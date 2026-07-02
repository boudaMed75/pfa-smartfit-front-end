import { useLocalSearchParams } from "expo-router";
import PoseAnalyzer from "../../components/detection-posture/PoseAnalyzer";

export default function Posture() {
  const { id } = useLocalSearchParams();

  return <PoseAnalyzer exerciseId={id} />;
}