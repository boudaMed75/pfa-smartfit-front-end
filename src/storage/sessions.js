import AsyncStorage from "@react-native-async-storage/async-storage";

export async function saveSession(session){
  const key = Date.now().toString();
  await AsyncStorage.setItem(key, JSON.stringify(session));
}