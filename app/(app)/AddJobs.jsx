import { StyleSheet, View, Text, Dimensions, FlatList, Pressable } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import JobCard from "./JobCard";
import AddJobMenu from "./addJobMenu";
import Error from "../Error";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";

const { width: windowWidth, height: windowHeight } = Dimensions.get('window');

const AddJobs = () => {
    const [errorMessage, setErrorMessage] = useState({ message: "" });
    const [jobs, setJobs] = useState([]);
    const [add, setAdd] = useState(false);

    const router = useRouter();
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    useEffect(() => {
        let isMounted = true;
        const checkExistence = async () => {
            try {
                const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                if (userAccessToken) {
                    const res = await fetch(`${BASE_URL}/fetchJobs`, {
                        method: "GET",
                        headers: { 'Authorization': `Bearer ${userAccessToken}` }
                    });
                    if (res.ok) {
                        const user = await res.json();
                        await SecureStore.setItemAsync("user_access_token", user.accessToken);
                        if (isMounted) setJobs(prev => [...prev, ...user.data]);
                        return;
                    }
                }

                const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                if (userRefreshToken) {
                    const res = await fetch(`${BASE_URL}/fetchJobs`, {
                        method: "GET",
                        headers: { 'Authorization': `Bearer ${userRefreshToken}` }
                    });
                    if (res.ok) {
                        const user = await res.json();
                        await SecureStore.setItemAsync("user_access_token", user.accessToken);
                        if (isMounted) setJobs(prev => [...prev, ...user.data]);
                        return;
                    }
                }

                await Promise.all([
                    SecureStore.deleteItemAsync("user_access_token"),
                    SecureStore.deleteItemAsync("user_refresh_token")
                ]);
                if (isMounted) router.replace("/(auth)/Login");
            } catch (e) {
                if (isMounted) router.replace("/(auth)/Login");
            }
        };

        checkExistence();
        return () => { isMounted = false; };
    }, []);

    const header = () => (
        <View style={styles.headerContainer}>
            <View>
                <Text style={[styles.headerTitle, { color: isDark ? "#FFFFFF" : "#111111" }]}>Posted Jobs</Text>
                <Text style={[styles.headerSubtitle, { color: isDark ? "#A0A0A0" : "#666666" }]}>
                    {jobs.length} {jobs.length === 1 ? 'listing active' : 'listings active'}
                </Text>
            </View>
        </View>
    );

    return (
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F8F9FA" }]}>
                <Error error={errorMessage} />
                
                <FlatList 
                    contentContainerStyle={styles.listContent}
                    data={jobs} 
                    renderItem={({ item, index }) => <JobCard job={item} index={index} />} 
                    keyExtractor={(item, index) => index.toString()} 
                    ListHeaderComponent={header}
                    showsVerticalScrollIndicator={false}
                />
                
                <Pressable 
                    onPress={() => setAdd(true)} 
                    style={({ pressed }) => [
                        styles.addButton, 
                        { 
                            backgroundColor: isDark ? "#FFFFFF" : "#111111",
                            transform: [{ scale: pressed ? 0.94 : 1 }] 
                        }
                    ]}
                >
                    <Text style={[styles.addButtonText, { color: isDark ? "#111111" : "#FFFFFF" }]}>＋</Text>
                </Pressable>

                {add && (
                    <AddJobMenu 
                        cancel={() => setAdd(false)} 
                        setErrorMessage={(error) => setErrorMessage(error)} 
                        setJobs={(object) => setJobs(prev => [...prev, object])}
                    />
                )}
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
        paddingBottom: 120,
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
    addButton: {
        position: "absolute",
        bottom: 110,
        right: 24,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 8,
    },
    addButtonText: {
        fontSize: 28,
        fontWeight: "300",
        marginTop: -2,
    }
});

export default AddJobs;