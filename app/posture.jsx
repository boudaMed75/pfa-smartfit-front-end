import PoseAnalyzer from "../src/components/PoseAnalyzer";
import { useLocalSearchParams } from "expo-router";

export default function Posture() {
  const { id } = useLocalSearchParams();

  return <PoseAnalyzer exerciseId={id} />;
}