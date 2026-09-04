import { StyleSheet, View, Text, Dimensions, Image, ScrollView, Pressable } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useRouter, Link } from "expo-router";
import { useState, useEffect, useMemo } from "react";
import * as SecureStore from "expo-secure-store";
import Animated, { useSharedValue, withTiming, useAnimatedStyle, runOnJS } from "react-native-reanimated";
import { Gesture, Directions, GestureHandlerRootView, GestureDetector } from 'react-native-gesture-handler';
import Error from "../Error";
import Success from "../Success";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";
import history from "../../assets/icons/history.png"

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";

const Connect = () => {
    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, { method: "HEAD" });
            return res.ok;
        } catch (e) {
            return false;
        }
    };

    let [errorMessage, setErrorMessage] = useState({ message: "" });
    let [successMessage, setSuccessMessage] = useState({ message: "" });
    let [imageURL, setImageURL] = useState(defaultPFP);

    let [embedless, setEmbedless] = useState(false);
    let [bioless, setBioless] = useState(false);

    let [jobs, setJobs] = useState([]);

    const router = useRouter();
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const position = useSharedValue(0);
    const opacity = useSharedValue(0);
    const rotate = useSharedValue(0);

    useEffect(() => {
        let isMounted = true;
        const checkExistence = async () => {
            try {
                const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                if (userAccessToken) {
                    const res = await fetch(`${BASE_URL}/jobRecommendations`, {
                        method: "GET",
                        headers: {
                            'Authorization': `Bearer ${userAccessToken}`
                        }
                    });
                    if (res.ok) {
                        const recommendations = await res.json();
                        await SecureStore.setItemAsync("user_access_token", recommendations.accessToken);
                        setJobs((prevJobs) => [...prevJobs, ...recommendations.data]);
                        return;
                    } else {
                        const r = await res.text();
                        if (r === "Embedding doesn't exist") {
                            setEmbedless(true);
                            return;
                        }
                        if (r === "The information necessary doesn't exist") {
                            setBioless(true);
                            return;
                        }
                    }
                }

                const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                if (userRefreshToken) {
                    const res = await fetch(`${BASE_URL}/jobRecommendations`, {
                        method: "GET",
                        headers: {
                            'Authorization': `Bearer ${userRefreshToken}`
                        }
                    });
                    if (res.ok) {
                        const recommendations = await res.json();
                        await SecureStore.setItemAsync("user_access_token", recommendations.accessToken);
                        setJobs((prevJobs) => [...prevJobs, ...recommendations.data]);
                        return;
                    } else {
                        const r = await res.text();
                        setErrorMessage({ message: r });
                        if (r === "Embedding doesn't exist") {
                            setEmbedless(true);
                            return;
                        }
                        if (r === "The information necessary doesn't exist") {
                            setBioless(true);
                            return;
                        }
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

    const handleJobRemoval = () => {
        setJobs((prevJobs) => prevJobs.slice(0, -1));
    };

    const handleJobAcceptance = async () => {
        try {
            const currentJob = jobs.at(-1);
            if (!currentJob) return;

            const userAccessToken = await SecureStore.getItemAsync("user_access_token");
            if (userAccessToken) {
                const res = await fetch(`${BASE_URL}/applyJob`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${userAccessToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ uid: currentJob.uid, poster_uid: currentJob.poster_uid })
                });
                if (res.ok) {
                    setSuccessMessage({ message: "Job Applied to Successfully" });
                    setJobs((prevJobs) => prevJobs.slice(0, -1));
                    return;
                } else {
                    setErrorMessage({ message: await res.text() });
                    setJobs((prevJobs) => prevJobs.slice(0, -1));
                    return;
                }
            }

            const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if (userRefreshToken) {
                const res = await fetch(`${BASE_URL}/applyJob`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${userRefreshToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ uid: currentJob.uid, poster_uid: currentJob.poster_uid })
                });
                if (res.ok) {
                    setSuccessMessage({ message: "Job Applied to Successfully" });
                    setJobs((prevJobs) => prevJobs.slice(0, -1));
                    return;
                } else {
                    setErrorMessage({ message: await res.text() });
                    setJobs((prevJobs) => prevJobs.slice(0, -1));
                    return;
                }
            }

            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            setJobs((prevJobs) => prevJobs.slice(0, -1));

        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        const r = async () => {
            position.value = 0;
            opacity.value = withTiming(1, { duration: 400 });
            rotate.value = 0;
            if (jobs.length !== 0) {
                const posterUid = jobs.at(-1)?.poster_uid;
                if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${posterUid}-profile-picture.png`)) {
                    setImageURL(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${posterUid}-profile-picture.png`);
                } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${posterUid}-profile-picture.jpg`)) {
                    setImageURL(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${posterUid}-profile-picture.jpg`);
                } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${posterUid}-profile-picture.jpeg`)) {
                    setImageURL(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${posterUid}-profile-picture.jpeg`);
                } else {
                    setImageURL(defaultPFP);
                }
            }
        };

        r();
    }, [jobs]);

    const flingRight = Gesture.Fling()
        .direction(Directions.RIGHT)
        .onStart(() => {
            position.value = withTiming(position.value + windowWidth, { duration: 200 });
            rotate.value = withTiming(10, { duration: 200 });
            opacity.value = withTiming(0, { duration: 200 }, (finished) => {
                if (finished) runOnJS(handleJobRemoval)();
            });
        });

    const flingLeft = Gesture.Fling()
        .direction(Directions.LEFT)
        .onStart(() => {
            position.value = withTiming(position.value - windowWidth, { duration: 200 });
            rotate.value = withTiming(-10, { duration: 200 });
            opacity.value = withTiming(0, { duration: 200 }, (finished) => {
                if (finished) runOnJS(handleJobAcceptance)();
            });
        });

    const combinedGesture = useMemo(
        () => Gesture.Race(flingRight, flingLeft),
        [flingRight, flingLeft]
    );

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: position.value }, { rotateZ: `${rotate.value}deg` }],
        opacity: opacity.value
    }));

    const triggerManualPass = () => {
        position.value = withTiming(windowWidth, { duration: 200 });
        rotate.value = withTiming(10, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, (finished) => {
            if (finished) runOnJS(handleJobRemoval)();
        });
    };

    const triggerManualApply = () => {
        position.value = withTiming(-windowWidth, { duration: 200 });
        rotate.value = withTiming(-10, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 }, (finished) => {
            if (finished) runOnJS(handleJobAcceptance)();
        });
    };

    const getTime = (created_at) => {
        const past = new Date(created_at);
        const now = new Date();
        const diffInMs = now.getTime() - past.getTime();
        
        const diffInSeconds = Math.floor(diffInMs / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;
        return `${diffInDays}d ago`;
    };

    const currentJob = jobs.at(-1);

    return (
        <SafeAreaProvider>
            {!embedless && !bioless && (
                <GestureHandlerRootView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                        <Error error={errorMessage} />
                        <Success success={successMessage} />

                        <View style={styles.topHeader}>
                            <Text style={[styles.brandTitle, { color: isDark ? "#FFFFFF" : "#111111" }]}>Khdmni <Text style={{ color: "#0a66c2" }}>Connect</Text></Text>
                            <Text style={[styles.brandSubtitle, { color: isDark ? "#888888" : "#666666" }]}>Swipe right to pass, left to apply</Text>
                        </View>

                        <View style={styles.hisView}>
                            <Link href="./JobApplicationHistory" asChild>
                                <Pressable style={styles.history}>
                                    <Image resizeMode="contain" style={[styles.historyImg, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={history}/>
                                </Pressable>
                            </Link>
                        </View>

                        

                        <GestureDetector gesture={combinedGesture}>
                            <View style={styles.detectorContainer}>
                                {jobs.length === 0 && (
                                    <View style={styles.emptyContainer}>
                                        <View style={[styles.emptyCard, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                                            <Text style={[styles.defaultText, { color: isDark ? "#FFFFFF" : "#111111", fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 8 }]}>
                                                All Caught Up!
                                            </Text>
                                            <Text style={[styles.defaultText, { color: isDark ? "#AAAAAA" : "#666666", fontSize: 14, textAlign: "center" }]}>
                                                You've reached your daily limit of job recommendations. Check back later for more matches.
                                            </Text>
                                        </View>
                                    </View>
                                )}
                                {jobs.length !== 0 && currentJob && (
                                    <View style={styles.cardWrapper}>
                                        <Animated.View style={[styles.modernCard, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }, animatedStyle]}>
                                            
                                            <View style={[styles.cardHeader, { borderBottomColor: isDark ? "#2C2C2C" : "#F0F0F0" }]}>
                                                <Image style={styles.posterAvatar} source={{ uri: imageURL }} />
                                                <View style={styles.posterInfo}>
                                                    <Text style={[styles.jobTitleText, { color: isDark ? "#FFFFFF" : "#111111" }]} numberOfLines={1}>
                                                        {currentJob.title}
                                                    </Text>
                                                    <Text style={[styles.timeText, { color: isDark ? "#888888" : "#666666" }]}>
                                                        Posted {getTime(currentJob.created_at)}
                                                    </Text>
                                                </View>
                                            </View>

                                            <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                                                <Text style={[styles.descriptionText, { color: isDark ? "#D1D1D1" : "#333333" }]}>
                                                    {currentJob.description}
                                                </Text>
                                            </ScrollView>

                                            <View style={[styles.cardFooterActions, { borderTopColor: isDark ? "#2C2C2C" : "#F0F0F0" }]}>
                                                <Pressable style={[styles.actionButton, styles.passButton, { borderColor: isDark ? "#444444" : "#CCCCCC" }]} onPress={triggerManualPass}>
                                                    <Text style={[styles.passButtonText, { color: isDark ? "#AAAAAA" : "#555555" }]}>Pass</Text>
                                                </Pressable>
                                                <Pressable style={[styles.actionButton, styles.applyButton]} onPress={triggerManualApply}>
                                                    <Text style={styles.applyButtonText}>Apply Now</Text>
                                                </Pressable>
                                            </View>

                                        </Animated.View>
                                    </View>
                                )}
                            </View>
                        </GestureDetector>
                    </SafeAreaView>
                </GestureHandlerRootView>
            )}
            {embedless && (
                <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE", justifyContent: "center", alignItems: "center", padding: 24 }]}>
                    <Text style={{ fontSize: 24, textAlign: "center", fontWeight: "bold", color: isDark ? "#FFFFFF" : "#111111", marginBottom: 12 }}>Account Lacks Embedding</Text>
                    <Text style={{ fontSize: 15, textAlign: "center", color: isDark ? "#AAAAAA" : "#666666", lineHeight: 22 }}>Please write a bio and upload your resume to unlock custom job matching.</Text>
                </SafeAreaView>
            )}
            {bioless && (
                <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE", justifyContent: "center", alignItems: "center", padding: 24 }]}>
                    <Text style={{ fontSize: 24, textAlign: "center", fontWeight: "bold", color: isDark ? "#FFFFFF" : "#111111", marginBottom: 12 }}>Account Lacks a Bio</Text>
                    <Text style={{ fontSize: 15, textAlign: "center", color: isDark ? "#AAAAAA" : "#666666", lineHeight: 22 }}>Please write a bio and upload your resume to unlock custom job matching.</Text>
                </SafeAreaView>
            )}
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
    },
    container: {
        flex: 1,
        alignItems: "center"
    },
    topHeader: {
        paddingTop: 12,
        paddingBottom: 8,
        alignItems: "center",
    },
    brandTitle: {
        fontSize: 20,
        fontWeight: "bold",
        fontFamily: "Satoshi-Variable",
    },
    brandSubtitle: {
        fontSize: 12,
        marginTop: 2,
        fontFamily: "Satoshi-Variable",
    },
    detectorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        paddingBottom: 24,
    },
    emptyContainer: {
        width: windowWidth * 0.85,
        alignItems: "center",
        justifyContent: "center",
    },
    emptyCard: {
        width: "100%",
        padding: 24,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },
    cardWrapper: {
        width: windowWidth,
        alignItems: "center",
        justifyContent: "center",
    },
    modernCard: {
        width: windowWidth * 0.88,
        height: windowHeight * 0.62,
        borderRadius: 20,
        borderWidth: 1,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 5,
    },
    cardHeader: {
        height: 80,
        width: "100%",
        borderBottomWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
    },
    posterAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    posterInfo: {
        flex: 1,
        paddingLeft: 14,
        justifyContent: "center",
    },
    jobTitleText: {
        fontSize: 18,
        fontWeight: "bold",
        fontFamily: "Satoshi-Variable",
    },
    timeText: {
        fontSize: 11,
        marginTop: 3,
        fontFamily: "Satoshi-Variable",
    },
    scrollContainer: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
    },
    descriptionText: {
        fontSize: 15,
        lineHeight: 22,
        fontFamily: "Satoshi-Variable",
    },
    cardFooterActions: {
        height: 70,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        borderTopWidth: 1,
    },
    actionButton: {
        flex: 1,
        height: 44,
        borderRadius: 22,
        alignItems: "center",
        justifyContent: "center",
    },
    passButton: {
        borderWidth: 1,
        marginRight: 8,
    },
    passButtonText: {
        fontSize: 15,
        fontWeight: "600",
        fontFamily: "Satoshi-Variable",
    },
    applyButton: {
        backgroundColor: "#0a66c2",
        marginLeft: 8,
    },
    applyButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
        fontFamily: "Satoshi-Variable",
    },
    hisView: {
        height: "5%",
        width: "100%",
        justifyContent: "center",
        alignItems: "center"
    },
    history: {
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center"
    },
    historyImg: {
        height: 24,
        width: 24
    }
});

export default Connect;