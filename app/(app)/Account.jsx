import { StyleSheet, View, Text, Dimensions, ScrollView, Image, Pressable } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";

const Account = () => {
    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, { method: "HEAD" });
            return res.ok;
        } catch (e) {
            return false;
        }
    };

    let [profileInfo, setProfileInfo] = useState({
        image: defaultPFP,
        username: "",
        bio: "",
        email: ""
    });

    const router = useRouter();
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    useEffect(() => {
        let isMounted = true;
        const checkExistence = async () => {
            try {
                const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                if (userAccessToken) {
                    const res = await fetch(`${BASE_URL}/user/getProfile`, {
                        method: "GET",
                        headers: {
                            'Authorization': `Bearer ${userAccessToken}`
                        }
                    });
                    if (res.ok) {
                        const user = await res.json();
                        await SecureStore.setItemAsync("user_access_token", user.accessToken);
                        if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`)) {
                            console.log("pfp png");
                            setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`});
                        } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpg`)) {
                            console.log("pfp jpg");
                            setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpg`});
                        } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpeg`)) {
                            setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpeg`});
                        } else {
                            setProfileInfo({...profileInfo, ...user.data});
                        }
                        return;
                    }
                }


                const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                if (userRefreshToken) {
                    const res = await fetch(`${BASE_URL}/user/getProfile`, {
                        method: "GET",
                        headers: {
                            'Authorization': `Bearer ${userRefreshToken}`
                        }
                    });
                    if (res.ok) {
                        const user = await res.json();
                        await SecureStore.setItemAsync("user_access_token", user.accessToken);
                        if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`)) {
                            setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`});
                        } else {
                            setProfileInfo({...profileInfo, ...user.data});
                        }
                        return;
                    }
                }

                await Promise.all([
                    SecureStore.deleteItemAsync("user_access_token"),
                    SecureStore.deleteItemAsync("user_refresh_token")
                ]);
                if (isMounted) router.replace("/(auth)/Login");

            } catch (e) {
                console.log(e);
                if (isMounted) router.replace("/(auth)/Login");
            }
        };

        checkExistence();

        return () => {
            isMounted = false;
        };
    }, []);

    const logout = async () => {
        await Promise.all([
            SecureStore.deleteItemAsync("user_access_token"),
            SecureStore.deleteItemAsync("user_refresh_token")
        ]);
        router.replace("/(auth)/Login");
    };

    return(
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    
                    <View style={[styles.profileHeaderCard, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                        <View style={styles.avatarContainer}>
                            <Image style={[styles.img, { borderColor: isDark ? "#3A3A3A" : "#E0E0E0" }]} source={{ uri: profileInfo.image }} />
                        </View>
                        <Text style={[styles.defaultText, styles.usernameText, { color: isDark ? "#FFFFFF" : "#111111" }]}>
                            {profileInfo.username || "User"}
                        </Text>
                    </View>

                    <View style={styles.contentSection}>
                        <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#AAAAAA" : "#555555" }]}>About Bio</Text>
                        <View style={[styles.cardBox, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>  
                            <Text style={[styles.defaultText, styles.bodyText, { color: isDark ? "#E0E0E0" : "#333333" }]}>
                                {profileInfo.bio || "No bio provided yet."}
                            </Text>
                        </View>

                        <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#AAAAAA" : "#555555" }]}>Email Address</Text>
                        <View style={[styles.cardBox, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0", minHeight: 60, justifyContent: "center" }]}>  
                            <Text style={[styles.defaultText, styles.bodyText, { color: isDark ? "#E0E0E0" : "#333333" }]}>
                                {profileInfo.email}
                            </Text>
                        </View>
                    </View>

                    <View style={[styles.dangerZone, { backgroundColor: isDark ? "#1A1414" : "#FFF5F5", borderColor: isDark ? "#4A2B2B" : "#FFD1D1" }]}>
                        <Text style={[styles.defaultText, styles.dangerTitle]}>Danger Zone</Text>
                        <Pressable style={({ pressed }) => [styles.logoutButton, { opacity: pressed ? 0.7 : 1 }]} onPress={logout}>
                            <Text style={[styles.defaultText, styles.logoutText]}>Log out of account</Text>
                        </Pressable>
                    </View>

                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        alignItems: "center",
        paddingBottom: 40,
        paddingTop: 16,
    },
    container: {
        flex: 1,
    },
    profileHeaderCard: {
        width: windowWidth * 0.88,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: "center",
        paddingVertical: 24,
        paddingHorizontal: 16,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },
    avatarContainer: {
        position: "relative",
        marginBottom: 12,
    },
    img: {
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 2,
    },
    usernameText: {
        fontSize: 22,
        fontWeight: "bold",
        textAlign: "center",
    },
    contentSection: {
        width: windowWidth * 0.88,
        alignItems: "center",
    },
    titleText: {
        marginTop: 16,
        marginBottom: 8,
        fontSize: 14,
        fontWeight: "600",
        textAlign: "left",
        width: "100%",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    cardBox: {
        width: "100%",
        minHeight: 100,
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    bodyText: {
        fontSize: 15,
        lineHeight: 22,
    },
    dangerZone: {
        width: windowWidth * 0.88,
        borderRadius: 16,
        borderWidth: 1,
        padding: 20,
        marginTop: 32,
        alignItems: "flex-start",
    },
    dangerTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#d93838",
        marginBottom: 12,
    },
    logoutButton: {
        width: "100%",
        paddingVertical: 8,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#d93838",
    }
});

export default Account;