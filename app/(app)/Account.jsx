import { StyleSheet, View, Text, Dimensions, ScrollView, Image, Pressable} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store"
import { BASE_URL } from "../../src/config/BASE_URL";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
const defaultPFP = "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg";

const Account = () => {

    const checkPhotoExists = async (link) => {
        try {
            const res = await fetch(link, {method: "HEAD"});
            console.log("Photo exists: ", res.ok, "for", link.slice(link.length-3, link.length));
            return res.ok;
        } catch (e) {
            return false;
        }
    }


    let [profileInfo, setProfileInfo] = useState({
        image: defaultPFP,
        username: "",
        bio: "",
        email: ""
    });

    const router = useRouter();



    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        console.log("HIIIIIIIIIIII");
                        const res = await fetch(`${BASE_URL}/user/getProfile`, {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`)){
                                setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`});
                            } else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpg`)){
                                setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpg`});
                            }else if (await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpeg`)){
                                setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.jpeg`});
                            } else {
                                setProfileInfo({...profileInfo, ...user.data});
                            }
                            return;
                        }  else {
                            console.log("HE AINT OK");
                        }
    
                    } else {
                        console.log("invalid token access");
                    }

                    console.log("access token null");
    
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch(`${BASE_URL}/user/getProfile`, {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            if(await checkPhotoExists(`https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`)){
                                setProfileInfo({...profileInfo, ...user.data, image: `https://yqaetskffslpwdpxotbf.supabase.co/storage/v1/object/public/pfps/uid=${user.data.uid}-profile-picture.png`});
                            } else {
                                setProfileInfo({...profileInfo, ...user.data});
                            }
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


        const logout = async () => {
            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            router.replace("/(auth)/Login");
        }

    

    return(
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                    <View style={styles.imgCont}>
                        <Image style={styles.img} source={{uri: profileInfo.image}}/>
                        <Text style={[styles.defaultText, {fontSize: 24, fontWeight: "bold", marginTop: 10, marginBottom: 35}]}>{profileInfo.username}</Text>
                    </View>
                    <View style={styles.bottomCont}>
                        <Text style={[styles.defaultText, styles.titleText]}>Bio:</Text>
                        <View style={styles.bio}>  
                            <Text style={styles.defaultText}>{profileInfo.bio}</Text>
                        </View>
                        <Text style={[styles.defaultText, styles.titleText]}>Email:</Text>
                        <View style={[styles.bio, {minHeight: windowHeight*0.1, justifyContent: "center"}]}>  
                            <Text style={styles.defaultText}>{profileInfo.email}</Text>
                        </View>
                    </View>
                    <View style={styles.dangerZone}>
                        <Text style={[styles.defaultText, {width: "100%", padding: 20, textAlign: "left", fontSize: 22, fontWeight: "bold",
                            color: "#cf3a3a"
                        }]}>Danger Zone</Text>

                        <Pressable onPress={logout}>
                            <Text style={[styles.defaultText, {width: "100%", padding: 5, paddingLeft: 20, textAlign: "left", fontSize: 19, fontWeight: "bold",
                            color: "#cf3a3a"
                        }]}>Log out</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}



const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    titleText: {
        marginTop: 35,
        marginBottom: 10,
        fontSize: 20, fontWeight: "bold", textAlign: "left", width: windowWidth*0.8
    },
    scrollView: {
        flex: 1,
    },
    scrollContent:{
        alignItems: "center",
        paddingBottom: 60
    },
    container: {
        flex: 1,
        backgroundColor: '#ffffff'
    },
    imgCont: {
        backgroundColor: "#FFE4C4",
        height: windowHeight*0.4,
        width: windowWidth,
        justifyContent: "flex-end",
        alignItems: "center",
        flexDirection: "column",
        borderBottomRightRadius: 70,
        borderBottomLeftRadius: 70
    },
    img: {
        width: "30%",
        aspectRatio: 1,
        borderRadius: windowWidth*0.15,
        borderWidth: 1,
        borderColor: "#000000"
    },

    bottomCont: {
        width: windowWidth,
        minHeight: windowHeight*0.6,
        backgroundColor: '#ffffff',
        flexDirection: "column",
        alignItems: "center"
    },

    bio: {
        width: windowWidth*0.8,
        minHeight: windowHeight*0.2,
        height: "auto",
        backgroundColor: "#f0efef",
        borderRadius: 20,
        padding: 20
    },
    dangerZone: {
        width: windowWidth*0.9,
        height: windowHeight* 0.3,
        backgroundColor: "rgb(255, 164, 164)",
        borderWidth: 2,
        borderStyle: "dashed",
        borderColor: "#ce0000",
        borderRadius: 10,
        marginBottom: 20,
        marginTop: 200
    }
});


export default Account