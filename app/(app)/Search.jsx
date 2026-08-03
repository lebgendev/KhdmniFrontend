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
                        setPosts([...posts, ...p.data]);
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
                        setPosts([...posts, ...p.data]);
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

    
    

    return(
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, {backgroundColor: (theme === "dark" ? "#000" : "#fff")}]}>
                <Error error={errorMessage}/>
                <View style={{height: windowHeight*0.1, width: windowWidth, flexDirection: "row", justifyContent: "center", alignItems: "center",
                    borderBottomColor: "#000", borderBottomWidth: 1
                }}>
                    <TextInput style={styles.input} value={query} onChangeText={setQuery} placeholder="Software Engineer..."
                    placeholderTextColor="#d3d3d3" maxLength={255}/>
                    <Pressable onPress={search}>
                        <Image style={{height: windowHeight*0.05, aspectRatio: 1}} source={searchIcon}/>
                    </Pressable>
                </View>
                {posts.length !== 0 && !loading && <FlatList contentContainerStyle={styles.list} data={posts} renderItem={({item, index}) => <PostCard post={item} index={index} />} 
                keyExtractor={(item, index) => index.toString()}/>}
                {posts.length === 0 && !loading && <View style={{justifyContent: "center", alignItems: "center", flex: 1}}>
                    <Text>How about you search for something?</Text>
                    </View>}
                {loading && <View style={{justifyContent: "center", alignItems: "center", flex: 1}}>
                    <ActivityIndicator size="large" color="#7b7b7b"/>
                    </View>}
            </SafeAreaView>
        </SafeAreaProvider>
    );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 60
  },
  list: {
        justifyContent: "center",
        alignItems: "center"
    },
    input: {
        width: "80%",
        height: "60%",
        borderWidth: 1,
        borderColor: "#000",
        padding: 10,
        borderRadius: 20,
        margin: 5
    }
});


export default Search