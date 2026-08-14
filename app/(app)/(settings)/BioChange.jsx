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
import { useGlobalContext } from "../../GlobalContext" // Adjust path if needed

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const BioChange = () => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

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
                        if (isMounted && user.data?.bio) setBio(user.data.bio);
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
                        if (isMounted && user.data?.bio) setBio(user.data.bio);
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
                    setSuccessMessage({message: "Bio Updated Successfully"});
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
                    setSuccessMessage({message: "Bio Updated Successfully"});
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
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                <Error error={errorMessage}/>
                <Success success={successMessage}/>
                
                <View style={styles.headerContainer}>
                    <Pressable 
                        onPress={() => {
                            if(router.canGoBack()) router.back();
                        }} 
                        style={[styles.iconContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}
                    >
                        <Image style={[styles.img, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={arrowLeft}/>
                    </Pressable>
                    <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#FFFFFF" : "#111111" }]}>Edit Bio</Text>
                    <Pressable 
                        onPress={changeBio} 
                        style={[styles.iconContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}
                    >
                        <Image style={[styles.img, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={accept}/>
                    </Pressable>
                </View>

                <View style={{width: windowWidth, height: windowHeight*0.9, alignItems: "center"}}>
                    <View style={[styles.box, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                        <TextInput 
                            value={bio} 
                            onChangeText={setBio} 
                            placeholder="Hello, my name is..."
                            placeholderTextColor={isDark ? "#666666" : "#a8a7a7"} 
                            style={[styles.input, { color: isDark ? "#FFFFFF" : "#000000" }]}
                            multiline 
                            maxLength={255}
                        />
                        <Text style={{width: "100%", height: 30, textAlign: "right", paddingRight: 15,
                            color: (bio.length >= 255 ? "#c20101" : (isDark ? "#888888" : "#666666"))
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
        fontSize: 20, 
        fontWeight: "800", 
        textAlign: "center", 
        flex: 1,
        letterSpacing: -0.5
    },
    container: {
        flex: 1,
    },
    headerContainer: {
        width: windowWidth,
        height: windowHeight * 0.1,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        marginTop: 10,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    img: {
        height: 20,
        width: 20,
        resizeMode: "contain"
    },
    box: {
        marginTop: 30,
        minHeight: windowHeight*0.2,
        width: windowWidth*0.88,
        borderWidth: 1,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        overflow: "hidden"
    },
    input: {
        minHeight: windowHeight*0.16,
        width: "100%",
        paddingHorizontal: 20,
        paddingTop: 16,
        textAlignVertical: "top",
        fontSize: 16,
        fontFamily: "Satoshi-Variable"
    }
});

export default BioChange;