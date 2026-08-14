import { Text, View, ImageBackground, StyleSheet, Dimensions } from "react-native"
import { Link } from "expo-router"
import bg from "../../assets/bgs/authBG.png"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const windowHeight = Dimensions.get("window").height;
const windowWidth = Dimensions.get("window").width;



const Welcome = () => {


    return(
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <ImageBackground resizeMethod="cover" source={bg} style={{height: "100%", width: "100%"}}>
                    <View style={styles.logoCont}>
                        <View style={{height: "50%", aspectRatio: 1, backgroundColor: "#fff", borderRadius: 15, justifyContent: "center", alignItems: "center"}}>
                            <Text>Logo</Text>
                        </View>
                    </View>
                    <View style={styles.inner}>
                        <Text style={[styles.defaultText, {width: "100%", alignSelf: "flex-start", fontSize: 45}]}>Welcome to</Text>
                        <Text style={[styles.defaultText, {width: "80%", alignSelf: "flex-start", fontSize: 45}]}>Khdmni</Text>
                        <Text style={styles.defaultText}>
                            A portal made for you, specifically, to survive the current market.
                        </Text>

                        <Link href="./Login" style={[styles.btn, styles.defaultText]}>
                            Continue
                            
                        </Link>

                    </View>
                </ImageBackground>
            </SafeAreaView>
        </SafeAreaProvider>
       
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    defaultText: {
        fontFamily: "Montserrat-Bold",
        fontSize: 17,
        color: "#000000"
    },
    logoCont: {
        width: windowWidth,
        height: windowHeight*0.4,
        justifyContent: "center",
        alignItems: "center"
    },
    inner: {
        width: windowWidth,
        height: windowHeight*0.6,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        backgroundColor: "#fff",
        alignItems: "center",
        padding: 35
    },
    btn: {
        textAlign: "center",
        textAlignVertical: "center",
        marginTop: windowHeight*0.2,
        alignSelf: "flex-end",
        flexDirection: "row"

    }
})

export default Welcome;