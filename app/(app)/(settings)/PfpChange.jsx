import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity, Pressable } from "react-native"
import { useState } from "react"
import { useRouter } from "expo-router"
import * as SecureStore from "expo-secure-store"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import x from "../../../assets/icons/x.png"
import accept from "../../../assets/icons/accept.png"
import Error from "../../Error"
import Success from "../../Success"
import { BASE_URL } from "../../../src/config/BASE_URL"
import * as ImagePicker from 'expo-image-picker';
import arrowLeft from "../../../assets/icons/arrowLeft.png"
import { fetch } from "expo/fetch"
import { File } from "expo-file-system"
import { useGlobalContext } from "../../GlobalContext" 

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const PfpChange = () => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const [selectedFile, setSelectedFile] = useState(null);
    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [successMessage, setSuccessMessage] = useState({message: ""});

    const router = useRouter(); 

    const pickDocument = async () => {
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permissionResult.granted) {
                setErrorMessage({message: 'Permission to access the media library is required.'});
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'], 
                allowsEditing: true, 
                quality: 0.8, 
            });

            if (!result.canceled && result.assets && result.assets[0]) {
                const file = result.assets[0];
                setSelectedFile(file);
            }
        } catch (error) {
            console.error('Error picking document:', error);
        }
    };

    const confirm = async () => {
        try {
            if(!selectedFile) return;

            const file = new File(selectedFile.uri);
            const formData = new FormData();
            formData.append('avatar', file);

            const userAccessToken = await SecureStore.getItemAsync("user_access_token");
            if(userAccessToken){
                const response = await fetch(`${BASE_URL}/user/changePfp`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${userAccessToken}`
                    },
                    body: formData,
                });
                
                if(response.status >= 200 && response.status < 400) {
                    setSuccessMessage({message: "Profile Picture Updated Successfully"});
                    return;
                } else {
                    setErrorMessage({message: response.statusText});
                }
            } 

            const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if(userRefreshToken){
                const response = await fetch(`${BASE_URL}/user/changePfp`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${userRefreshToken}`
                    },
                    body: formData,
                });
                
                if(response.status >= 200 && response.status < 400) {
                    setSuccessMessage({message: "Profile Picture Updated Successfully"});
                    return;
                } else {
                    setErrorMessage({message: response.statusText});
                    return;
                }
            } 

            await Promise.all([
                SecureStore.deleteItemAsync("user_access_token"),
                SecureStore.deleteItemAsync("user_refresh_token")
            ]);
            
        } catch(e) {
            console.log(e);
        } 
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                <Error error={errorMessage}/>
                <Success success={successMessage}/>
                
                {!selectedFile && (
                    <View style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                        <View style={styles.headerContainer}>
                            <Pressable onPress={() => {
                                if(router.canGoBack()) router.back();
                            }} style={[styles.iconContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                                <Image style={[styles.img, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={arrowLeft}/>
                            </Pressable>
                            <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#FFFFFF" : "#111111" }]}>Change Profile Picture</Text>
                            <View style={{width: 44}} />
                        </View>
                        
                        <TouchableOpacity style={[styles.button, { 
                            backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", 
                            borderColor: isDark ? "#2C2C2C" : "#E0E0E0",
                            top: windowHeight * 0.5, 
                            left: windowWidth * 0.5,
                            transform: [{translateX: "-50%"}, {translateY: "-50%"}]
                        }]} onPress={pickDocument}>
                            <Text style={[styles.defaultText, {fontSize: 18, fontWeight: "700", color: isDark ? "#FFFFFF" : "#111111"}]}>Select Image</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {selectedFile && (
                    <View style={[styles.container, { backgroundColor: isDark ? "#121212" : "#F4F2EE" }]}>
                        <View style={styles.headerContainer}>
                            <Pressable onPress={() => {
                                setSelectedFile(null);
                            }} style={[styles.iconContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                                <Image style={[styles.img, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={x}/>
                            </Pressable>
                            
                            <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#FFFFFF" : "#111111" }]}>Change Profile Picture</Text>
                            
                            <Pressable onPress={confirm} style={[styles.iconContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                                <Image style={[styles.img, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={accept}/>
                            </Pressable>
                        </View>
                        
                        <Image 
                            style={[styles.button, {
                                top: windowHeight * 0.5, 
                                left: windowWidth * 0.5,
                                transform: [{translateX: "-50%"}, {translateY: "-50%"}], 
                                position: "absolute",
                                borderColor: isDark ? "#2C2C2C" : "#E0E0E0"
                            }]} 
                            source={{uri: selectedFile.uri}}
                        />
                    </View>
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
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
    button: {
        width: windowWidth * 0.65,
        aspectRatio: 1,
        borderRadius: (windowWidth * 0.65) / 2,
        borderWidth: 1,
        position: "absolute",
        justifyContent: "center", 
        alignItems: "center",
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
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
    }
});

export default PfpChange;