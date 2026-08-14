import { StyleSheet, View, Text, Dimensions, FlatList, Image, Pressable, TextInput, ActivityIndicator} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { useGlobalContext } from "../GlobalContext";
import PostCard from "./PostCard";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { BASE_URL } from "../../src/config/BASE_URL";

import Error from "../Error";

import searchIcon from "../../assets/icons/searchIcon.png"


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const Search = () => {

    const router = useRouter();

    const { theme, setTheme } = useGlobalContext();

    let [errorMessage, setErrorMessage] = useState({message: ""});
    
    let [posts, setPosts] = useState([]);
    let [query, setQuery] = useState("");
    let [loading, setLoading] = useState(false);


    const search = async () => {
        setLoading(true);
        setPosts([]);
        try{
                const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                if(userAccessToken){
                    const res = await fetch(`${BASE_URL}/search`, {
                        method: "POST",
                        headers: {
                            'Authorization': `Bearer ${userAccessToken}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({query: query})
                    });
                    if(res.ok) {
                        const p = await res.json();
                        setPosts(p.data);
                        setLoading(false);
                        return;
                    }  else {
                        setErrorMessage({message: await res.text()});
                        setLoading(false);
                    }

                } else {
                    console.log("invalid token access");
                }

                console.log("access token null");

                const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                if(userRefreshToken){
                    const res = await fetch(`${BASE_URL}/search`, {
                        method: "POST",
                        headers: {
                            'Authorization': `Bearer ${userRefreshToken}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({query: query})
                    });
                    if(res.ok) {
                        const p = await res.json();
                        setPosts(p.data);
                        setLoading(false);
                        return;
                    } else {
                        setErrorMessage({message: await res.text()});
                        console.log("invalid refresh token");
                        setLoading(false);
                    }
                } 
                setLoading(false);
                await Promise.all([
                    SecureStore.deleteItemAsync("user_access_token"),
                    SecureStore.deleteItemAsync("user_refresh_token")
                ]);
                console.log("failed to verify tokens");
                
            } catch(e) {
                console.log("failed to get tokens");
                console.log(e);
            }    
    }

    const isDark = theme === "dark";

    return(
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, {backgroundColor: isDark ? "#121212" : "#F4F2EE"}]}>
                <Error error={errorMessage}/>
                
                <View style={[styles.header, { 
                    backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF",
                    borderBottomColor: isDark ? "#2C2C2C" : "#E0E0E0"
                }]}>
                    <Pressable onPress={() => router.back()} style={styles.backButton}>
                        <Text style={[styles.backText, { color: isDark ? "#FFFFFF" : "#666666" }]}>←</Text>
                    </Pressable>

                    <View style={[styles.searchBarWrapper, { backgroundColor: isDark ? "#2A2A2A" : "#EEF3F8", borderColor: isDark ? "#3A3A3A" : "transparent" }]}>
                        <TextInput 
                            style={[styles.input, { color: isDark ? "#FFFFFF" : "#000000" }]} 
                            value={query} 
                            onChangeText={setQuery} 
                            placeholder="Search posts, jobs, ideas..."
                            placeholderTextColor="#8C8C8C" 
                            maxLength={255} 
                            onSubmitEditing={search}
                            returnKeyType="search"
                            autoFocus
                        />
                    </View>

                    <Pressable onPress={search} style={styles.searchActionBtn}>
                        <Text style={styles.searchActionText}>Search</Text>
                    </Pressable>
                </View>

                {posts.length !== 0 && !loading && (
                    <FlatList 
                        contentContainerStyle={styles.list} 
                        data={posts} 
                        renderItem={({item, index}) => (
                            <View style={[styles.cardContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                                <PostCard post={item} index={index} />
                            </View>
                        )} 
                        keyExtractor={(item, index) => index.toString()}
                        showsVerticalScrollIndicator={false}
                    />
                )}

                {posts.length === 0 && !loading && (
                    <View style={styles.centerState}>
                        <View style={[styles.emptyIconBox, { backgroundColor: isDark ? "#1F1F1F" : "#EFECE6" }]}>
                            <Image style={[styles.emptyIconImg, { tintColor: isDark ? "#8C8C8C" : "#666666" }]} source={searchIcon}/>
                        </View>
                        <Text style={[styles.emptyTitle, { color: isDark ? "#FFFFFF" : "#222222" }]}>Explore Professional Network</Text>
                        <Text style={[styles.emptySubtitle, { color: isDark ? "#A0A0A0" : "#666666" }]}>
                            Find insights, updates, and connections by searching keywords or roles.
                        </Text>
                    </View>
                )}

                {loading && (
                    <View style={styles.centerState}>
                        <ActivityIndicator size="large" color="#0a66c2"/>
                        <Text style={[styles.loadingText, { color: isDark ? "#A0A0A0" : "#666666" }]}>Searching professional feed...</Text>
                    </View>
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 60
    },
    header: {
        height: 60,
        width: windowWidth,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        borderBottomWidth: 1,
    },
    backButton: {
        padding: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    backText: {
        fontSize: 20,
        fontWeight: "bold",
    },
    searchBarWrapper: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        height: 38,
        borderRadius: 6,
        paddingHorizontal: 8,
        marginHorizontal: 8,
        borderWidth: 1,
    },
    searchIconImg: {
        height: 16,
        aspectRatio: 1,
        marginRight: 6,
    },
    input: {
        flex: 1,
        height: "100%",
        padding: 0,
        fontSize: 14,
        fontFamily: "Satoshi-Variable",
    },
    searchActionBtn: {
        paddingHorizontal: 8,
        justifyContent: "center",
        alignItems: "center",
    },
    searchActionText: {
        color: "#0a66c2",
        fontWeight: "600",
        fontSize: 14,
        fontFamily: "Satoshi-Variable",
    },
    list: {
        paddingTop: 8,
        paddingBottom: 20,
        alignItems: "center"
    },
    cardContainer: {
        width: windowWidth > 600 ? 580 : windowWidth - 16,
        borderRadius: 8,
        marginBottom: 8,
        borderWidth: 1,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 2,
    },
    centerState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 32,
    },
    emptyIconBox: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 14,
    },
    emptyIconImg: {
        width: 28,
        height: 28,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 6,
        textAlign: "center",
        fontFamily: "Satoshi-Variable",
    },
    emptySubtitle: {
        fontSize: 13,
        textAlign: "center",
        lineHeight: 18,
        fontFamily: "Satoshi-Variable",
    },
    loadingText: {
        marginTop: 12,
        fontSize: 13,
        fontFamily: "Satoshi-Variable",
    }
});

export default Search;