import { StyleSheet, View, Text, Dimensions, FlatList, Image, Pressable} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { useGlobalContext } from "../GlobalContext";
import PostCard from "./PostCard";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { BASE_URL } from "../../src/config/BASE_URL";
const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";
import plus from "../../assets/icons/addIcon.png";


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const Home = () => {

    const router = useRouter();

    const { theme, setTheme } = useGlobalContext();

    let [errorMessage, setErrorMessage] = useState({message: ""});

    let [img, setImg] = useState(defaultPFP);

    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, {method: "HEAD"});
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    const getImgLink = async (uid) => {
        if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`)){
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.png`);
        } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`)){
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpg`);
        }else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`)){
            setImg(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${uid}-profile-picture.jpeg`);
        } 
    }
    
    
    let [posts, setPosts] = useState([]);

    useEffect(() => {
                let isMounted = true;
                const checkExistence = async () => {
                    try{
                        const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                        if(userAccessToken){
                            const res = await fetch(`${BASE_URL}/fetchPosts`, {
                                method: "GET",
                                headers: {
                                    'Authorization': `Bearer ${userAccessToken}`
                                }
                            });
                            if(res.ok) {
                                const p = await res.json();
                                setPosts([...posts, ...p.data]);
                                await getImgLink(p.uid);
                                console.log(posts);
                                return;
                            }  else {
                                console.log(await res.text());
                                console.log("HE AINT OK");
                            }
        
                        } else {
                            console.log("invalid token access");
                        }
    
                        console.log("access token null");
        
                        const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                        if(userRefreshToken){
                            const res = await fetch(`${BASE_URL}/fetchPosts`, {
                                method: "GET",
                                headers: {
                                    'Authorization': `Bearer ${userRefreshToken}`
                                }
                            });
                            if(res.ok) {
                                const p = await res.json();
                                setPosts([...posts, ...p.data]);
                                await getImgLink(p.uid);
                                return;
                            } else {
                                console.log("invalid refresh token");
                            }
                        } 
    
                        await Promise.all([
                            SecureStore.deleteItemAsync("user_access_token"),
                            SecureStore.deleteItemAsync("user_refresh_token")
                        ]);
                        console.log("failed to verify tokens");
                        if(isMounted) router.replace("/(auth)/Login");
                        
                    } catch(e) {
                        console.log("failed to get tokens");
                        console.log(e);
                        if(isMounted) router.replace("/(auth)/Login");
                    }    
                    
                }
        
                checkExistence();
    
                return () => {
                    isMounted = false;
                };
                
            }, []);
    

    return(
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, {backgroundColor: (theme === "dark" ? "#000" : "#fff")}]}>
                <View style={{height: windowHeight*0.1, width: windowWidth, flexDirection: "row", justifyContent: "center", alignItems: "center",
                    borderBottomColor: "#000", borderBottomWidth: 1
                }}>
                    <Image source={{uri: img}} style={{height: windowHeight*0.07, aspectRatio: 1, borderRadius: windowHeight*0.035}}/>
                    <View style={{width: windowWidth*0.675, justifyContent: "center", alignItems: "center"}}>
                        <Text>Khdmni</Text>
                    </View>
                    <Pressable>
                        <Image source={plus} style={{height: windowHeight*0.07, width: windowHeight*0.07}}/>
                    </Pressable>
                </View>
                <FlatList contentContainerStyle={styles.list} data={posts} renderItem={({item, index}) => <PostCard post={item} index={index} />} 
                keyExtractor={(item, index) => index.toString()}/>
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
    }
});


export default Home