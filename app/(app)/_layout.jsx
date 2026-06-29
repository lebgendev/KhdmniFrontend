import { Stack } from "expo-router";
import Navigator from "./Navigator";

export default function Layout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <Navigator />
    </>
  );
}