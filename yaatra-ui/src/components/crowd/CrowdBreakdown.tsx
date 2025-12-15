import { Card } from "@/components/ui/card";

type Props = {
  appUsers: number;
  bluetoothDevices: number;
  result: any;
};

const getCrowdLevelColor = (level: string) => {
  switch (level?.toLowerCase()) {
    case "low": return "text-green-600";
    case "moderate": return "text-yellow-600";
    case "high": return "text-orange-600";
    case "very high": return "text-red-600";
    default: return "text-gray-600";
  }
};

const getConfidenceColor = (confidence: string) => {
  switch (confidence?.toLowerCase()) {
    case "high": return "text-green-600";
    case "medium": return "text-yellow-600";
    case "low": return "text-red-600";
    default: return "text-gray-600";
  }
};

export function CrowdBreakdown({ appUsers, bluetoothDevices, result }: Props) {
  const crowdLevel = result.crowdLevel || result.level || 'Unknown';

  return (
    <Card className="p-4 space-y-3">
      <h3 className="font-semibold text-lg">📊 Crowd Intelligence Report</h3>

      <div className="text-sm space-y-1 bg-gray-50 p-3 rounded">
        <p>📱 App Users: <span className="font-medium">{result.appUsers ?? appUsers}</span> × 1.0 = {(result.calculation?.appContribution ?? 0).toFixed(1)}</p>
        <p>📡 Bluetooth Devices: <span className="font-medium">{result.bluetoothDevices ?? bluetoothDevices}</span> × 0.6 = {(result.calculation?.bluetoothContribution ?? 0).toFixed(1)}</p>
      </div>

      <div className="bg-blue-50 p-3 rounded text-sm">
        <p className="text-blue-700 font-mono">{result.calculation?.formula || "(App Users × 1.0) + (Bluetooth Devices × 0.6)"}</p>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-500">Final Score</p>
          <p className="font-bold text-2xl">{(result.finalScore ?? 0).toFixed(1)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Crowd Level</p>
          <p className={`font-bold text-xl ${getCrowdLevelColor(crowdLevel)}`}>
            {crowdLevel}
          </p>
        </div>
      </div>

      {result.confidence && (
        <div className="flex justify-between items-center text-sm border-t pt-2">
          <span>Confidence: <span className={`font-semibold ${getConfidenceColor(result.confidence)}`}>{result.confidence}</span></span>
          <span>Data Quality: <span className="font-medium">{result.dataQuality || 'N/A'}</span></span>
        </div>
      )}

      {result.explanation && (
        <p className="text-sm text-gray-600 bg-yellow-50 p-2 rounded border-l-4 border-yellow-400">
          💡 {result.explanation}
        </p>
      )}

      {result.timestamp && (
        <p className="text-xs text-gray-400 text-right">
          Last updated: {new Date(result.timestamp).toLocaleTimeString()}
        </p>
      )}
    </Card>
  );
}
