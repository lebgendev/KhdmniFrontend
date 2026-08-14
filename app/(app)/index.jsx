import { StyleSheet, View, Text, Dimensions, FlatList, Image, Pressable, RefreshControl } from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { BASE_URL } from "../../src/config/BASE_URL";
import { useGlobalContext } from "../GlobalContext";
import PostCard from "./PostCard";
import AddPostMenu from "./AddPostMenu";

const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";
import plus from "../../assets/icons/addIcon.png";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const Home = () => {
    const router = useRouter();
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    let [errorMessage, setErrorMessage] = useState({ message: "" });
    let [img, setImg] = useState(defaultPFP);
    let [posts, setPosts] = useState([]);
    let [refreshing, setRefreshing] = useState(false);

    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, { method: "HEAD" });
            return res.ok;
        } catch (e) {
            return false;
        }
    };

    const getImgLink = async (uid) => {
        if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`)) {
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`);
        } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`)) {
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`);
        } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`)) {
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`);
        }
    };

    const [isAdding, setIsAdding] = useState(false);

    const fetchPostsAndProfile = async () => {
        try {
            const userAccessToken = await SecureStore.getItemAsync("user_access_token");
            if (userAccessToken) {
                const res = await fetch(`${BASE_URL}/fetchPosts`, {
                    method: "GET",
                    headers: {
                        'Authorization': `Bearer ${userAccessToken}`
                    }
                });
                if (res.ok) {
                    const p = await res.json();
                    setPosts(p.data);
                    await getImgLink(p.uid);
                    return true;
                }
            }

            const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if (userRefreshToken) {
                const res = await fetch(`${BASE_URL}/fetchPosts`, {
                    method: "GET",
                    headers: {
                        'Authorization': `Bearer ${userRefreshToken}`
                    }
                });
                if (res.ok) {
                    const p = await res.json();
                    setPosts(p.data);
                    await getImgLink(p.uid);
                    return true;
                }
            } 

            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            router.replace("/(auth)/Login");
            return false;
        } catch (e) {
            console.log("failed to get tokens", e);
            router.replace("/(auth)/Login");
            return false;
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchPostsAndProfile();
        setRefreshing(false);
    };

    useEffect(() => {
        let isMounted = true;
        const loadInitial = async () => {
            if (isMounted) {
                await fetchPostsAndProfile();
            }
        };

        loadInitial();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                <View style={[styles.header, { 
                    backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF",
                    borderBottomColor: isDark ? "#2C2C2C" : "#E0E0E0"
                }]}>
                    <Image source={{ uri: img }} style={styles.navAvatar} />
                    <View style={styles.navTitleContainer}>
                        <Text style={[styles.navTitle, { color: isDark ? "#FFFFFF" : "#111111" }]}>Khdmni</Text>
                    </View>
                    <Pressable style={styles.plusButton} onPress={() => setIsAdding(true)}>
                        <Image source={plus} style={[styles.plusIcon, { tintColor: isDark ? "#FFFFFF" : "#666666" }]} />
                    </Pressable>
                </View>

                <FlatList 
                    contentContainerStyle={styles.list} 
                    data={posts} 
                    renderItem={({ item, index }) => <PostCard post={item} index={index} />} 
                    keyExtractor={(item, index) => index.toString()}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh} 
                            tintColor={isDark ? "#FFFFFF" : "#000000"} 
                        />
                    }
                />
                {isAdding && (
                    <AddPostMenu 
                        cancel={() => setIsAdding(false)} 
                        setErrorMessage={setErrorMessage} 
                        setPosts={setPosts} 
                    />
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 60
    },
    header: {
        height: 56,
        width: windowWidth,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    navAvatar: {
        height: 36,
        width: 36,
        borderRadius: 18,
    },
    navTitleContainer: {
        flex: 1,
        alignItems: "center",
    },
    navTitle: {
        fontSize: 18,
        fontWeight: "bold",
        fontFamily: "Satoshi-Variable",
    },
    plusButton: {
        padding: 4,
    },
    plusIcon: {
        height: 24,
        width: 24,
    },
    list: {
        paddingTop: 8,
        paddingBottom: 20,
        alignItems: "center"
    }
});

export default Home;