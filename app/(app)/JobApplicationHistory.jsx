import { StyleSheet, View, Text, Dimensions, FlatList } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import JobApplicationHistoryCard from "./JobApplicationHistoryCard";
import Error from "../Error";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

const JobApplicationHistory = () => {
    const [errorMessage, setErrorMessage] = useState({ message: "" });
    const [jobs, setJobs] = useState([]);

    const router = useRouter();
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    useEffect(() => {
        let isMounted = true;

        const fetchHistory = async () => {
            try {
                const userAccessToken = await SecureStore.getItemAsync("user_access_token");

                if (userAccessToken) {
                    const res = await fetch(`${BASE_URL}/user/jobApplicationHistory`, {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${userAccessToken}`
                        }
                    });

                    if (res.ok) {
                        const user = await res.json();

                        await SecureStore.setItemAsync(
                            "user_access_token",
                            user.accessToken
                        );

                        if (isMounted) {
                            user.data.forEach(u => delete u.embedding);
                            console.log(user.data);
                            setJobs(user.data);
                        }

                        return;
                    } else {
                        setErrorMessage({message: await res.text()});
                    }
                }

                const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");

                if (userRefreshToken) {
                    const res = await fetch(`${BASE_URL}/user/jobApplicationHistory`, {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${userRefreshToken}`
                        }
                    });

                    if (res.ok) {
                        const user = await res.json();

                        await SecureStore.setItemAsync(
                            "user_access_token",
                            user.accessToken
                        );

                        if (isMounted) {
                            console.log(user.data);
                            setJobs(user.data);
                        }

                        return;
                    }
                }

                await Promise.all([
                    SecureStore.deleteItemAsync("user_access_token"),
                    SecureStore.deleteItemAsync("user_refresh_token")
                ]);

                if (isMounted) {
                    router.replace("/(auth)/Login");
                }

            } catch (e) {
                if (isMounted) {
                    router.replace("/(auth)/Login");
                }
            }
        };

        fetchHistory();

        return () => {
            isMounted = false;
        };
    }, []);


    const header = () => (
        <View style={styles.headerContainer}>
            <View>
                <Text style={[styles.headerTitle, { color: isDark ? "#FFFFFF" : "#111111" }]}>
                    Application History
                </Text>

                <Text style={[styles.headerSubtitle, { color: isDark ? "#A0A0A0" : "#666666" }]}>
                    {jobs.length}{" "}
                    {jobs.length === 1
                        ? "application"
                        : "applications"}
                </Text>
            </View>
        </View>
    );

    return (
        <SafeAreaProvider>
            <SafeAreaView
                style={[ styles.container, { backgroundColor: isDark ? "#121212" : "#F8F9FA" }]}>
                <Error error={errorMessage} />

                <FlatList
                    contentContainerStyle={styles.listContent}
                    data={jobs}
                    renderItem={({ item, index }) => (
                        <JobApplicationHistoryCard
                            job={item}
                            index={index}
                        />
                    )}
                    keyExtractor={(item, index) => index.toString()}
                    ListHeaderComponent={header}
                    showsVerticalScrollIndicator={false}
                />
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    listContent: {
        paddingHorizontal: windowWidth * 0.05,
        paddingBottom: 60,
    },

    headerContainer: {
        width: "100%",
        paddingVertical: 24,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    headerTitle: {
        fontFamily: "Satoshi-Variable",
        fontSize: 28,
        fontWeight: "800",
        letterSpacing: -0.5,
    },

    headerSubtitle: {
        fontFamily: "Satoshi-Variable",
        fontSize: 14,
        marginTop: 4,
        fontWeight: "500",
    },
});

export default JobApplicationHistory;
