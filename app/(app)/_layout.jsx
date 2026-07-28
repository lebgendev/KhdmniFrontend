import { Stack, useSegments } from "expo-router";
import Navigator from "./Navigator";

export default function Layout() {
  const path = useSegments();
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      {!path.includes("(settings)") && <Navigator />}
    </>
  );
}