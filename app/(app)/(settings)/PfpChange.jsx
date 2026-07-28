import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity, Pressable } from "react-native"
import { useState, useEffect } from "react"
import { useRouter } from "expo-router"
import * as SecureStore from "expo-secure-store"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import x from "../../../assets/icons/x.png"
import accept from "../../../assets/icons/accept.png"
import Error from "../../Error"
import Success from "../../Success"
import * as DocumentPicker from 'expo-document-picker';


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const PfpChange = () => {

    const [selectedFile, setSelectedFile] = useState(null);

    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [successMessage, setSuccessMessage] = useState({message: ""});

    const router = useRouter(); 


    const pickDocument = async () => {
        try {
        const result = await DocumentPicker.getDocumentAsync({
            type: ["image/png", "image/jpg", "image/jpeg"], 
            copyToCacheDirectory: true,
        });

        if (!result.canceled) {
            const file = result.assets[0];
            setSelectedFile(file);
            console.log('Selected File:', file.name, file.uri, file.size, file.mimeType);
        }
        } catch (error) {
            console.error('Error picking document:', error);
        }
    };

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <Error error={errorMessage}/>
                <Success success={successMessage}/>
                {!selectedFile && <View style={styles.container}>
                    <TouchableOpacity style={styles.button} onPress={pickDocument}>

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
                    <Pressable>
                        <Image style={styles.img} source={accept}/>
                    </Pressable>
                    
                </View>
                <View style={{justifyContent: "center", alignItems: "center", top: windowHeight*0.5, left: windowWidth*0.5,
                    transform: [{translateX: "-50%"}, {translateY: "-50%"}]
                }}>
                    <Image style={styles.button} source={selectedFile}>

                    </Image>
                </View>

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