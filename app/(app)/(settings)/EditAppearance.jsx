
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { View, Dimensions, Text, StyleSheet, ScrollView, Image, Pressable, Switch } from "react-native"
import { Link } from "expo-router";
import edit from "../../../assets/icons/edit.png"
import arrow from "../../../assets/icons/arrowRight.png"
import arrowLeft from "../../../assets/icons/arrowLeft.png"
import { useRouter } from "expo-router";
import { useState } from "react";


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const EditAppearance = () => {

    const router = useRouter();
    const [isEnabled, setIsEnabled] = useState(false);
    const toggleSwitch = () => setIsEnabled(previousState => !previousState);




    return(
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <ScrollView style={styles.container} contentContainerStyle={styles.inner}>
                    <Pressable onPress={() => {
                        if(router.canGoBack) router.back();
                    }} style={{position: "absolute", top: 0, left: 0, padding: 20}}>
                        <Image source={arrowLeft} style={{height: windowHeight*0.05, aspectRatio: 1}}></Image>
                    </Pressable>
                    <View style={{width: windowWidth, height: windowHeight*0.4, justifyContent: "center", alignItems: "center"}}>
                        <Text style={[styles.defaultText, {fontSize: 30, fontWeight: "bold"}]}>Edit Appearance</Text>
                    </View>
                    <View style={styles.option}>
                        <Text style={styles.defaultText, {width: "80%", fontSize: 20}}>Dark Theme</Text>
                        <Switch
                            trackColor={{ false: '#fff', true: '#000' }}
                            thumbColor={isEnabled ? '#f5dd4b' : '#f4f3f4'}
                            ios_backgroundColor="#3e3e3e"
                            onValueChange={toggleSwitch}
                            value={isEnabled}
                            style={[styles.img, {}]}
                        />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    )


}

const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    container: {
        backgroundColor: "#ffffff",
        flex: 1
    },
    inner: {
        paddingBottom: 60,
        alignItems: "center"
    },

    option: {
        width: windowWidth*0.9,
        height: windowHeight*0.075,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around"
    },
    img: {
        height: windowHeight*0.04,
        width: windowHeight*0.04
    }

});



export default EditAppearance