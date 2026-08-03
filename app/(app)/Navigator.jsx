import { Dimensions, StyleSheet, Image, View, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store"

import homeIcon from "../../assets/icons/homeIcon.png"
import accountIcon from "../../assets/icons/accountIcon.png"
import connectIcon from "../../assets/icons/connectIcon.png"
import searchIcon from "../../assets/icons/searchIcon.png"
import addIcon from "../../assets/icons/addIcon.png"
import manageIcon from "../../assets/icons/manageIcon.png"
import settingsIcon from "../../assets/icons/settingsIcon.png"
import { BASE_URL } from "../../src/config/BASE_URL";



const Navigator = () => {

    let [role, setRole] = useState("");

    const insets = useSafeAreaInsets();

    const router = useRouter();

    useEffect(() => {
                let isMounted = true;
                const checkExistence = async () => {
                    try{
                        const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                        if(userAccessToken){
                            console.log("HIIIIIIIIIIII");
                            const res = await fetch(`${BASE_URL}/navigation`, {
                                method: "GET",
                                headers: {
                                    'Authorization': `Bearer ${userAccessToken}`
                                }
                            });
                            if(res.ok) {
                                const user = await res.text();
                                console.log(user);
                                setRole(user);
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
                            const res = await fetch(`${BASE_URL}/navigation`, {
                                method: "GET",
                                headers: {
                                    'Authorization': `Bearer ${userRefreshToken}`
                                }
                            });
                            if(res.ok) {
                                const user = await res.text();
                                console.log(user);
                                setRole(user);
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
        <View style={[styles.nav, {marginBottom: insets.bottom > 0 ? insets.bottom : 16}]}>
            <Link href="./" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={homeIcon}/>
                </Pressable>
            </Link>
            <Link href="./Search" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={searchIcon}/>
                </Pressable>
            </Link>
            {role === "candidate" && <Link href="./Connect" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={connectIcon}/>
                </Pressable>
            </Link>}
            {role === "employer" && <Link href="./ManageJobs" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={manageIcon}/>
                </Pressable>
            </Link>}
            {role === "company" && <Link href="./AddJobs" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={addIcon}/>
                </Pressable>
            </Link>}
            <Link href="./Account" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={accountIcon}/>
                </Pressable>
            </Link>
            <Link href="./Settings" asChild>
                <Pressable style={styles.button}>
                    <Image resizeMode="contain" style={styles.img} source={settingsIcon}/>
                </Pressable>
            </Link>
        </View>
    );
}


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;


const styles = StyleSheet.create({
    nav: {
        zIndex: 999,
        width: windowWidth,
        height: windowHeight*0.075,
        bottom: 0,
        position: 'absolute',
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        backgroundColor: "#ffffff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },
    button: {
        width: '20%',
        height: '75%',
        justifyContent: "center",
        alignItems: "center"
    },
    img: {
        height: 40,
        width: 100
    }
})


export default Navigator