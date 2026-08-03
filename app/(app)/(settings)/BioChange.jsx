import { View, Text, Image, StyleSheet, Dimensions, TextInput, Pressable } from "react-native"
import { useState, useEffect } from "react"
import { useRouter } from "expo-router"
import * as SecureStore from "expo-secure-store"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import arrowLeft from "../../../assets/icons/arrowLeft.png"
import accept from "../../../assets/icons/accept.png"
import Error from "../../Error"
import Success from "../../Success"
import { BASE_URL } from "../../../src/config/BASE_URL"


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const BioChange = () => {

    let [bio, setBio] = useState("");

    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [successMessage, setSuccessMessage] = useState({message: ""});

    const router = useRouter();

    useEffect(() => {
                let isMounted = true;
                const checkExistence = async () => {
                    try{
                        const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                        if(userAccessToken){
                            const res = await fetch(`${BASE_URL}/user/getProfile`, {
                                method: "GET",
                                headers: {
                                    'Authorization': `Bearer ${userAccessToken}`
                                }
                            });
                            if(res.ok) {
                                const user = await res.json();
                                await SecureStore.setItemAsync("user_access_token", user.accessToken);
                                setBio(user.data.bio);
                                return;
                            } 
        
                        } 
        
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
                                setBio(user.data.bio);
                                return;
                            } 
                        } 
    
                        await Promise.all([
                            SecureStore.deleteItemAsync("user_access_token"),
                            SecureStore.deleteItemAsync("user_refresh_token")
                        ]);
                        if(isMounted) router.replace("/(auth)/Login");
                        
                    } catch(e) {
                        console.log(e);
                        if(isMounted) router.replace("/(auth)/Login");
                    }    
                    
                }
        
                checkExistence();
    
                return () => {
                    isMounted = false;
                };
                
            }, []);

    

    const changeBio = async () => {
        try{
            const userAccessToken = await SecureStore.getItemAsync("user_access_token");
            if(userAccessToken){
                const res = await fetch(`${BASE_URL}/user/changeBio`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${userAccessToken}`,
                        'Content-Type': 'application/json', 
                    },
                    body: JSON.stringify({bio: bio})
                });
                if(res.ok) {
                    const user = await res.json();
                    await SecureStore.setItemAsync("user_access_token", user.accessToken);
                    setSuccessMessage({message: "Bio Updated Succussfully"});
                    return;
                } else {
                    setErrorMessage({message: await res.text()});
                }

            } 

            const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if(userRefreshToken){
                const res = await fetch(`${BASE_URL}/user/changeBio`, {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${userRefreshToken}`,
                        'Content-Type': 'application/json', 
                    },
                    body: JSON.stringify({bio: bio})
                });
                if(res.ok) {
                    const user = await res.json();
                    await SecureStore.setItemAsync("user_access_token", user.accessToken);
                    setSuccessMessage({message: "Bio Updated Succussfully"});
                    return;
                } else {
                    setErrorMessage({message: await res.text()});
                    return;
                }
            } 

            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            if(isMounted) router.replace("/(auth)/Login");
            
        } catch(e) {
            console.log(e);
            if(isMounted) router.replace("/(auth)/Login");
        } 
    }







    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <Error error={errorMessage}/>
                <Success success={successMessage}/>
                <View style={{width: windowWidth, height: windowHeight*0.1, flexDirection: "row", justifyContent: "center", alignItems: "center"}}>
                    <Pressable onPress={() => {
                        if(router.canGoBack) router.back();
                    }}>
                        <Image style={styles.img} source={arrowLeft}/>
                    </Pressable>
                    <Text style={[styles.defaultText, styles.titleText]}>Edit Bio</Text>
                    <Pressable onPress={changeBio}>
                        <Image style={styles.img} source={accept}/>
                    </Pressable>
                    
                </View>
                <View style={{width: windowWidth, height: windowHeight*0.9, alignItems: "center"}}>
                    <View style={styles.box}>
                        <TextInput value={bio} onChangeText={setBio} placeholder="Hello, my name is..."
                        placeholderTextColor="#a8a7a7" style={styles.input}
                        multiline maxLength={255}/>
                        <Text style={{width: "100%", height: 30, textAlign: "right", paddingRight: 10,
                            color: (bio.length >= 255 ? "#c20101" : "#000")
                        }}>
                            {bio.length}/255
                        </Text>
                    </View>
                </View>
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
        fontSize: 20, fontWeight: "bold", textAlign: "left", width: windowWidth*0.6
    },
    container: {
        flex: 1,
        backgroundColor: '#ffffff'
    },
    img: {
        marginTop: 40,
        height: windowHeight*0.05,
        width: windowHeight*0.05,
        margin: 20
    },
    box: {
        marginTop: 30,
        minHeight: windowHeight*0.2,
        width: windowWidth*0.8,
        borderWidth: 1,
        borderColor: "#000",
        borderRadius: 15
    },
    input: {
        minHeight: windowHeight*0.16,
        width: "100%",
        padding: 20,
        textAlignVertical: "top"
    }
})




export default BioChange