import fs from 'node:fs';
import path from 'node:path';

export const FEATURE_NAMES = [
  'male',
  'age',
  'education',
  'currentSmoker',
  'cigsPerDay',
  'BPMeds',
  'prevalentStroke',
  'prevalentHyp',
  'diabetes',
  'totChol',
  'sysBP',
  'diaBP',
  'BMI',
  'heartRate',
  'glucose',
] as const;

export const CONTINUOUS_COLS = [
  'age',
  'cigsPerDay',
  'totChol',
  'sysBP',
  'diaBP',
  'BMI',
  'heartRate',
  'glucose',
] as const;

export interface TreeNode {
  leaf?: number;
  expectedValue: number;
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
  gain?: number;
  samples: number;
}

export interface ModelMetrics {
  datasetRows: number;
  trainRows: number;
  testRows: number;
  positiveRate: number;
  testRocAuc: number;
  testAccuracy: number;
  testBrierScore: number;
  featureImportances: Array<{ feature: string; importance: number }>;
  cohortMeans: Record<string, number>;
}

export interface ModelArtifact {
  featureNames: string[];
  continuousCols: string[];
  imputeMeans: Record<string, number>;
  scaler: {
    mean: Record<string, number>;
    std: Record<string, number>;
  };
  baseScore: number;
  learningRate: number;
  trees: TreeNode[];
  metrics: ModelMetrics;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function sigmoid(x: number): number {
  if (x >= 0) {
    const z = Math.exp(-x);
    return 1 / (1 + z);
  }
  const z = Math.exp(x);
  return z / (1 + z);
}

function parseFraminghamCsv(csvPath: string): {
  rows: Array<Record<string, number | null>>;
  targets: number[];
} {
  const raw = fs.readFileSync(csvPath, 'utf-8');
  const lines = raw
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const headers = lines[0].split(',').map((h) => h.trim());
  const targetIdx = headers.indexOf('TenYearCHD');
  if (targetIdx === -1) {
    throw new Error('TenYearCHD column missing in framingham.csv');
  }

  const rows: Array<Record<string, number | null>> = [];
  const targets: number[] = [];

  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length !== headers.length) continue;

    const record: Record<string, number | null> = {};
    for (const feat of FEATURE_NAMES) {
      const idx = headers.indexOf(feat);
      const valStr = parts[idx]?.trim();
      if (!valStr || valStr === 'NA' || valStr === 'NaN') {
        record[feat] = null;
      } else {
        const parsed = Number(valStr);
        record[feat] = Number.isFinite(parsed) ? parsed : null;
      }
    }
    const y = Number(parts[targetIdx]);
    if (Number.isFinite(y)) {
      rows.push(record);
      targets.push(y);
    }
  }

  return { rows, targets };
}

interface TrainParams {
  maxDepth: number;
  learningRate: number;
  regLambda: number;
  gamma: number;
  minChildWeight: number;
  nEstimators: number;
}

function buildTree(
  X: number[][],
  indices: number[],
  gradients: number[],
  hessians: number[],
  depth: number,
  params: TrainParams,
  featureGains: number[]
): TreeNode {
  let sumG = 0;
  let sumH = 0;
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    sumG += gradients[idx];
    sumH += hessians[idx];
  }

  const leafWeight = -sumG / (sumH + params.regLambda);

  if (depth >= params.maxDepth || indices.length < 10 || sumH < params.minChildWeight * 2) {
    return {
      leaf: leafWeight,
      expectedValue: leafWeight,
      samples: indices.length,
    };
  }

  const parentScore = (sumG * sumG) / (sumH + params.regLambda);
  let bestGain = 0;
  let bestFeature = -1;
  let bestThreshold = 0;

  const numFeatures = X[0].length;
  for (let f = 0; f < numFeatures; f++) {
    // Sort sample indices by feature f value
    const sorted = indices.slice().sort((a, b) => X[a][f] - X[b][f]);

    let leftG = 0;
    let leftH = 0;

    for (let i = 0; i < sorted.length - 1; i++) {
      const idx = sorted[i];
      const nextIdx = sorted[i + 1];
      leftG += gradients[idx];
      leftH += hessians[idx];

      // Skip identical feature values
      if (X[idx][f] === X[nextIdx][f]) continue;

      const rightG = sumG - leftG;
      const rightH = sumH - leftH;

      if (leftH < params.minChildWeight || rightH < params.minChildWeight) {
        continue;
      }

      const gain =
        0.5 *
          ((leftG * leftG) / (leftH + params.regLambda) +
            (rightG * rightG) / (rightH + params.regLambda) -
            parentScore) -
        params.gamma;

      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = f;
        bestThreshold = 0.5 * (X[idx][f] + X[nextIdx][f]);
      }
    }
  }

  if (bestFeature === -1 || bestGain <= 0) {
    return {
      leaf: leafWeight,
      expectedValue: leafWeight,
      samples: indices.length,
    };
  }

  featureGains[bestFeature] += bestGain;

  const leftIndices: number[] = [];
  const rightIndices: number[] = [];
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    if (X[idx][bestFeature] <= bestThreshold) {
      leftIndices.push(idx);
    } else {
      rightIndices.push(idx);
    }
  }

  const leftNode = buildTree(
    X,
    leftIndices,
    gradients,
    hessians,
    depth + 1,
    params,
    featureGains
  );
  const rightNode = buildTree(
    X,
    rightIndices,
    gradients,
    hessians,
    depth + 1,
    params,
    featureGains
  );

  const expectedValue =
    (leftNode.expectedValue * leftNode.samples +
      rightNode.expectedValue * rightNode.samples) /
    indices.length;

  return {
    featureIndex: bestFeature,
    threshold: bestThreshold,
    left: leftNode,
    right: rightNode,
    expectedValue,
    gain: bestGain,
    samples: indices.length,
  };
}

function predictTree(node: TreeNode, x: number[]): number {
  let curr = node;
  while (curr.leaf === undefined) {
    if (x[curr.featureIndex!] <= curr.threshold!) {
      curr = curr.left!;
    } else {
      curr = curr.right!;
    }
  }
  return curr.leaf;
}

function computeRocAuc(yTrue: number[], yPred: number[]): number {
  const pairs = yTrue.map((y, idx) => ({ y, p: yPred[idx] }));
  pairs.sort((a, b) => a.p - b.p);

  const posCount = yTrue.filter((y) => y === 1).length;
  const negCount = yTrue.length - posCount;
  if (posCount === 0 || negCount === 0) return 0.5;

  let rankSum = 0;
  let i = 0;
  while (i < pairs.length) {
    let j = i;
    while (j < pairs.length && pairs[j].p === pairs[i].p) {
      j++;
    }
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) {
      if (pairs[k].y === 1) {
        rankSum += avgRank;
      }
    }
    i = j;
  }

  return (rankSum - (posCount * (posCount + 1)) / 2) / (posCount * negCount);
}

function main() {
  const csvPath = path.resolve(process.cwd(), 'public/assets/aistudio/framingham_2c0e57dc.csv');
  const outPath = path.resolve(process.cwd(), 'src/ml/modelArtifact.json');

  const { rows, targets } = parseFraminghamCsv(csvPath);
  const n = rows.length;

  // 1. Compute column means for missing-value imputation (matching data.fillna(data.mean()))
  const imputeMeans: Record<string, number> = {};
  for (const feat of FEATURE_NAMES) {
    let sum = 0;
    let count = 0;
    for (const row of rows) {
      const val = row[feat];
      if (val !== null) {
        sum += val;
        count++;
      }
    }
    imputeMeans[feat] = count > 0 ? sum / count : 0;
  }

  const imputedMatrix: number[][] = rows.map((row) =>
    FEATURE_NAMES.map((feat) => (row[feat] !== null ? row[feat]! : imputeMeans[feat]))
  );

  // 2. StandardScaler on continuous columns (matching sklearn StandardScaler ddof=0)
  const scalerMean: Record<string, number> = {};
  const scalerStd: Record<string, number> = {};
  const contIndices = CONTINUOUS_COLS.map((c) => FEATURE_NAMES.indexOf(c));

  for (let c = 0; c < CONTINUOUS_COLS.length; c++) {
    const colName = CONTINUOUS_COLS[c];
    const fIdx = contIndices[c];
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += imputedMatrix[i][fIdx];
    }
    const mean = sum / n;
    let sqDiff = 0;
    for (let i = 0; i < n; i++) {
      const d = imputedMatrix[i][fIdx] - mean;
      sqDiff += d * d;
    }
    const std = Math.sqrt(sqDiff / n) || 1;
    scalerMean[colName] = mean;
    scalerStd[colName] = std;

    for (let i = 0; i < n; i++) {
      imputedMatrix[i][fIdx] = (imputedMatrix[i][fIdx] - mean) / std;
    }
  }

  // 3. Deterministic 70/30 split (seed=42)
  const rng = mulberry32(42);
  const shuffledIndices = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = shuffledIndices[i];
    shuffledIndices[i] = shuffledIndices[j];
    shuffledIndices[j] = tmp;
  }

  const splitPoint = Math.floor(n * 0.7);
  const trainIdx = shuffledIndices.slice(0, splitPoint);
  const testIdx = shuffledIndices.slice(splitPoint);

  const X_train = trainIdx.map((i) => imputedMatrix[i]);
  const y_train = trainIdx.map((i) => targets[i]);
  const X_test = testIdx.map((i) => imputedMatrix[i]);
  const y_test = testIdx.map((i) => targets[i]);

  // 4. Train second-order XGBoost binary logistic classifier
  const posTrain = y_train.reduce((acc, v) => acc + v, 0);
  const baseProb = posTrain / y_train.length;
  const baseScore = Math.log(baseProb / (1 - baseProb));

  const params: TrainParams = {
    maxDepth: 3,
    learningRate: 0.08,
    regLambda: 4.0,
    gamma: 0.25,
    minChildWeight: 6.0,
    nEstimators: 75,
  };

  const trainMargins = new Array<number>(X_train.length).fill(baseScore);
  const trees: TreeNode[] = [];
  const featureGains = new Array<number>(FEATURE_NAMES.length).fill(0);
  const allTrainRowIndices = Array.from({ length: X_train.length }, (_, i) => i);

  for (let m = 0; m < params.nEstimators; m++) {
    const gradients = new Array<number>(X_train.length);
    const hessians = new Array<number>(X_train.length);

    for (let i = 0; i < X_train.length; i++) {
      const p = sigmoid(trainMargins[i]);
      gradients[i] = p - y_train[i];
      hessians[i] = Math.max(p * (1 - p), 1e-6);
    }

    const tree = buildTree(
      X_train,
      allTrainRowIndices,
      gradients,
      hessians,
      0,
      params,
      featureGains
    );
    trees.push(tree);

    for (let i = 0; i < X_train.length; i++) {
      trainMargins[i] += params.learningRate * predictTree(tree, X_train[i]);
    }
  }

  // 5. Evaluate on 30% holdout test set
  const testProbs = X_test.map((x) => {
    let margin = baseScore;
    for (const tree of trees) {
      margin += params.learningRate * predictTree(tree, x);
    }
    return sigmoid(margin);
  });

  const testRocAuc = computeRocAuc(y_test, testProbs);
  let correct = 0;
  let brierSum = 0;
  for (let i = 0; i < y_test.length; i++) {
    const predLabel = testProbs[i] >= 0.5 ? 1 : 0;
    if (predLabel === y_test[i]) correct++;
    const diff = testProbs[i] - y_test[i];
    brierSum += diff * diff;
  }

  const totalGain = featureGains.reduce((a, b) => a + b, 0) || 1;
  const featureImportances = FEATURE_NAMES.map((feature, idx) => ({
    feature,
    importance: Number((featureGains[idx] / totalGain).toFixed(4)),
  })).sort((a, b) => b.importance - a.importance);

  const positiveTotal = targets.reduce((acc, v) => acc + v, 0);

  const artifact: ModelArtifact = {
    featureNames: [...FEATURE_NAMES],
    continuousCols: [...CONTINUOUS_COLS],
    imputeMeans,
    scaler: {
      mean: scalerMean,
      std: scalerStd,
    },
    baseScore,
    learningRate: params.learningRate,
    trees,
    metrics: {
      datasetRows: n,
      trainRows: X_train.length,
      testRows: X_test.length,
      positiveRate: Number((positiveTotal / n).toFixed(4)),
      testRocAuc: Number(testRocAuc.toFixed(4)),
      testAccuracy: Number((correct / y_test.length).toFixed(4)),
      testBrierScore: Number((brierSum / y_test.length).toFixed(4)),
      featureImportances,
      cohortMeans: imputeMeans,
    },
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(artifact));
  console.log('Trained HeartCast GBDT model:', {
    datasetRows: artifact.metrics.datasetRows,
    trainRows: artifact.metrics.trainRows,
    testRows: artifact.metrics.testRows,
    testRocAuc: artifact.metrics.testRocAuc,
    testAccuracy: artifact.metrics.testAccuracy,
    topFeatures: artifact.metrics.featureImportances.slice(0, 6),
  });
}

main();
