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
import * as DocumentPicker from "expo-document-picker"
import arrowLeft from "../../../assets/icons/arrowLeft.png"
import { File } from "expo-file-system"
import { useGlobalContext } from "../../GlobalContext" 

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const ResumeChange = () => {
    const { theme } = useGlobalContext();
    const isDark = theme === "dark";

    const [selectedFile, setSelectedFile] = useState(null);
    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [successMessage, setSuccessMessage] = useState({message: ""});

    const router = useRouter(); 

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'application/pdf', 
                copyToCacheDirectory: true,
                multiple: false
            });

            if (!result.canceled && result.assets.length > 0) {
                setSelectedFile(result.assets[0]);
            }
        } catch (error) {
            console.log(error);
            setErrorMessage({message: "File Selection Failed"});
        }
    };

    const confirm = async () => {
        try {

            if(!selectedFile) return;
            let formData = new FormData();

            formData.append("document", new File(selectedFile.uri));

            const userAccessToken = await SecureStore.getItemAsync("user_access_token");
            if(userAccessToken){
                const response = await fetch(`${BASE_URL}/user/changeResume`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${userAccessToken}`
                    },
                    body: formData,
                });
                
                if(response.status >= 200 && response.status < 400) {
                    setSuccessMessage({message: "Resume Updated Successfully"});
                    return;
                } else {
                    setErrorMessage({message: response.statusText});
                    return;
                }
            } 

            const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
            if(userRefreshToken){
                const response = await fetch(`${BASE_URL}/user/changeResume`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${userRefreshToken}`
                    },
                    body: formData,
                });
                
                if(response.status >= 200 && response.status < 400) {
                    setSuccessMessage({message: "Resume Updated Successfully"});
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
            setErrorMessage({message: e.message});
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
                            <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#FFFFFF" : "#111111" }]}>Change Resume</Text>
                            <View style={{width: 44}} />
                        </View>
                        
                        <TouchableOpacity style={[styles.button, { 
                            backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", 
                            borderColor: isDark ? "#2C2C2C" : "#E0E0E0",
                            top: windowHeight * 0.5, 
                            left: windowWidth * 0.5,
                            transform: [{translateX: "-50%"}, {translateY: "-50%"}]
                        }]} onPress={pickDocument}>
                            <Text style={[styles.defaultText, {fontSize: 18, fontWeight: "700", color: isDark ? "#FFFFFF" : "#111111"}]}>Select PDF</Text>
                            <Text style={[styles.defaultText, {fontSize: 10, fontWeight: "700", color: isDark ? "#FFFFFF" : "#111111"}]}>Max Size: 2 MB</Text>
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
                            
                            <Text style={[styles.defaultText, styles.titleText, { color: isDark ? "#FFFFFF" : "#111111" }]}>Change Resume</Text>
                            
                            <Pressable onPress={confirm} style={[styles.iconContainer, { backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF", borderColor: isDark ? "#2C2C2C" : "#E0E0E0" }]}>
                                <Image style={[styles.img, { tintColor: isDark ? "#FFFFFF" : "#111111" }]} source={accept}/>
                            </Pressable>
                        </View>
                        
                        <View style={[
                                styles.pdfPreview,
                                {
                                    top: windowHeight * 0.5,
                                    left: windowWidth * 0.5,
                                    transform: [
                                        { translateX: "-50%" },
                                        { translateY: "-50%" }
                                    ],
                                    backgroundColor: isDark ? "#1F1F1F" : "#FFFFFF",
                                    borderColor: isDark ? "#2C2C2C" : "#E0E0E0"
                                }
                            ]}
                        >
                            <Text style={[styles.pdfLabel, { color: isDark ? "#FFFFFF" : "#111111" }]}>
                                PDF
                            </Text>

                            <Text
                                style={[
                                    styles.pdfName,
                                    { color: isDark ? "#AAAAAA" : "#666666" }
                                ]}
                                numberOfLines={2}
                            >
                                {selectedFile.name}
                            </Text>
                        </View>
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
    pdfPreview: {
        width: windowWidth * 0.65,
        height: windowWidth * 0.85,
        borderRadius: 12,
        borderWidth: 1,
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
    },

    pdfLabel: {
        fontFamily: "Satoshi-Variable",
        fontSize: 42,
        fontWeight: "800",
        marginBottom: 12,
    },

    pdfName: {
        fontFamily: "Satoshi-Variable",
        fontSize: 15,
        fontWeight: "600",
        textAlign: "center",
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

export default ResumeChange;