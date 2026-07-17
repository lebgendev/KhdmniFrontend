import { StyleSheet, View, Text, Dimensions, ScrollView, Image} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store"

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const Account = () => {


    let [profileInfo, setProfileInfo] = useState({
        image: "https://t3.ftcdn.net/jpg/00/64/67/80/360_F_64678017_zUpiZFjj04cnLri7oADnyMH0XBYyQghG.jpg",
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
                        const res = await fetch("http://192.168.100.10:5432/user/getProfile", {
                            method: "POST",
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            setProfileInfo({...profileInfo, ...user.data});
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
                        const res = await fetch("http://192.168.100.10:5432/user/getProfile", {
                            method: "POST",
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            setProfileInfo({...profileInfo, ...user.data});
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
    }
});


export default Account