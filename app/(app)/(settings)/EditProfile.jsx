
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { View, Dimensions, Text, StyleSheet, ScrollView, Image, Pressable } from "react-native"
import { Link } from "expo-router";
import edit from "../../../assets/icons/edit.png"
import arrow from "../../../assets/icons/arrowRight.png"
import arrowLeft from "../../../assets/icons/arrowLeft.png"
import { useRouter } from "expo-router";


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const EditProfile = () => {

    const router = useRouter()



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
                        <Text style={[styles.defaultText, {fontSize: 30, fontWeight: "bold"}]}>Edit Profile</Text>
                    </View>
                    <Link href="./UsernameChange" asChild>
                        <Pressable style={styles.option}>
                            <Text style={styles.defaultText, {width: "80%", fontSize: 20}}>Change Username</Text>
                            <Image style={styles.img} source={arrow}/>
                        </Pressable>
                    </Link>
                    <Link href="./BioChange" asChild>
                        <Pressable style={styles.option}>
                            <Text style={styles.defaultText, {width: "80%", fontSize: 20}}>Edit Bio</Text>
                            <Image style={styles.img} source={arrow}/>
                        </Pressable>
                    </Link>
                    <Link href="./PfpChange" asChild>
                        <Pressable style={styles.option}>
                            <Text style={styles.defaultText, {width: "80%", fontSize: 20}}>Change Profile Picture</Text>
                            <Image style={styles.img} source={arrow}/>
                        </Pressable>
                    </Link>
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



export default EditProfile