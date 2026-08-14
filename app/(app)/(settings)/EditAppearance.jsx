import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { View, Dimensions, Text, StyleSheet, ScrollView, Image, Pressable, Switch } from "react-native"
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import arrowLeft from "../../../assets/icons/arrowLeft.png"
import { useGlobalContext } from "../../GlobalContext" // Adjust path if needed

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const EditAppearance = () => {
    const router = useRouter();
    const { theme, setTheme } = useGlobalContext();
    const isDark = theme === "dark";

    const [isEnabled, setIsEnabled] = useState(isDark);

    useEffect(() => {
        setIsEnabled(theme === "dark");
    }, [theme]);

    const toggleSwitch = async () => {
        try {
            const nextState = !isEnabled;
            setIsEnabled(nextState);
            const newTheme = nextState ? "dark" : "light";
            
            await AsyncStorage.setItem("theme", newTheme);
            if (setTheme) {
                setTheme(newTheme);
            }
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                <ScrollView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]} contentContainerStyle={styles.inner}>
                    <Pressable 
                        onPress={() => {
                            if(router.canGoBack()) router.back();
                        }} 
                        style={[styles.backButton, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}
                    >
                        <Image source={arrowLeft} style={[styles.backIcon, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} />
                    </Pressable>

                    <View style={{width: windowWidth, height: windowHeight*0.3, justifyContent: "center", alignItems: "center"}}>
                        <Text style={[styles.defaultText, {fontSize: 28, fontWeight: "800", color: isDark ? "#FFFFFF" : "#111111", letterSpacing: -0.5}]}>Edit Appearance</Text>
                    </View>

                    <View style={[styles.option, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                        <Text style={[styles.defaultText, {fontSize: 17, color: isDark ? "#FFFFFF" : "#111111", fontWeight: "600", flex: 1}]}>Dark Theme</Text>
                        <Switch
                            trackColor={{ false: isDark ? "#2C2C2C" : "#E0E0E0", true: "#000000" }}
                            thumbColor={'#FFFFFF'}
                            ios_backgroundColor={isDark ? "#2C2C2C" : "#E0E0E0"}
                            onValueChange={toggleSwitch}
                            value={isEnabled}
                        />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    container: {
        flex: 1
    },
    inner: {
        paddingBottom: 60,
        alignItems: "center"
    },
    backButton: {
        position: "absolute",
        top: 20,
        left: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 10
    },
    backIcon: {
        height: 20,
        width: 20,
        resizeMode: "contain"
    },
    option: {
        width: windowWidth * 0.88,
        height: windowHeight * 0.08,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        borderWidth: 1,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    }
});

export default EditAppearance;