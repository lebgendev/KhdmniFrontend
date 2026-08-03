import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity, Pressable } from "react-native"
import { useState, useEffect } from "react"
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
import { File, Paths } from "expo-file-system"



const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const PfpChange = () => {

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

            console.log(result);

            if (!result.canceled && result.assets && result.assets[0]) {
                const file = result.assets[0];
                setSelectedFile(file);
            }
        } catch (error) {
            console.error('Error picking document:', error);
        }
    };


    const confirm = async () => {
            try{

                if(!selectedFile) return;


                const file = new File(selectedFile.uri);
                const formData = new FormData();
                formData.append('avatar', file);

                console.log(formData);

                const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    console.log(userAccessToken);
                if(userAccessToken){
                    const response = await fetch(`${BASE_URL}/user/changePfp`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${userAccessToken}`
                        },
                        body: formData,
                        });

                    console.log(response);
                    
                    if(response.status >= 200 && response.status < 400) {
                        setSuccessMessage({message: "Profile Picture Updated Succussfully"});
                        return;
                    } else {
                        console.log("fuh");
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
                        setSuccessMessage({message: "Profile Picture Updated Succussfully"});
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
            <SafeAreaView style={styles.container}>
                <Error error={errorMessage}/>
                <Success success={successMessage}/>
                {!selectedFile && <View style={styles.container}>
                    <View style={{width: windowWidth, height: windowHeight*0.1, flexDirection: "row", justifyContent: "center", alignItems: "center"}}>
                        <Pressable onPress={() => {
                            if(router.canGoBack) router.back();
                        }}>
                            <Image style={styles.img} source={arrowLeft}/>
                        </Pressable>
                        <Text style={[styles.defaultText, styles.titleText]}>Change Profile Picture</Text>
                        <Pressable>
                            <Image style={styles.img}/>
                        </Pressable>
                        
                    </View>
                    <TouchableOpacity style={[styles.button, {top: windowHeight*0.5, left: windowWidth*0.5,
                    transform: [{translateX: "-50%"}, {translateY: "-50%"}], position: "absolute",
                    justifyContent: "center", alignItems: "center"}]} onPress={pickDocument}>
                        <Text style={[styles.defaultText, {fontSize: 25, fontWeight: "bold"}]}>Select Image</Text>
                    </TouchableOpacity>
                </View>}
                {selectedFile && <>
                <View style={{width: windowWidth, height: windowHeight*0.1, flexDirection: "row", justifyContent: "center", alignItems: "center"}}>
                    <Pressable onPress={() => {
                        setSelectedFile(null);
                    }}>
                        <Image style={styles.img} source={x}/>
                    </Pressable>
                    <Text style={[styles.defaultText, styles.titleText]}>Change Profile Picture</Text>
                    <Pressable onPress={confirm}>
                        <Image style={styles.img} source={accept}/>
                    </Pressable>
                    
                </View>
                
                    <Image style={[styles.button, {top: windowHeight*0.5, left: windowWidth*0.5,
                    transform: [{translateX: "-50%"}, {translateY: "-50%"}], position: "absolute",
                    justifyContent: "center", alignItems: "center"}]} source={{uri: selectedFile.uri}}>

                    </Image>
                

                </>
                
                
                
                }
                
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
    button: {
        width: windowWidth*0.5,
        aspectRatio: 1,
        borderRadius: windowWidth*0.25,
        borderColor: "#000",
        borderWidth: 1
    },
    img: {
        marginTop: 40,
        height: windowHeight*0.05,
        width: windowHeight*0.05,
        margin: 20
    }
})




export default PfpChange