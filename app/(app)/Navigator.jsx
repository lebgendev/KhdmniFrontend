import { SafeAreaView, Dimensions, StyleSheet, Image } from "react-native";
import { Link } from "expo-router";

import homeIcon from "../../assets/icons/homeIcon.png"
import accountIcon from "../../assets/icons/accountIcon.png"
import connectIcon from "../../assets/icons/connectIcon.png"
import searchIcon from "../../assets/icons/searchIcon.png"




const Navigator = () => {

    return(
        <SafeAreaView style={styles.nav}>
            <Link style={styles.button} href="/" asChild>
                <Image resizeMode="contain" style={styles.img} source={homeIcon}/>
            </Link>
            <Link style={styles.button} href="/Search" asChild>
                <Image resizeMode="contain" style={styles.img} source={searchIcon}/>
            </Link>
            <Link style={styles.button} href="/Connect" asChild>
                <Image resizeMode="contain" style={styles.img} source={connectIcon}/>
            </Link>
            <Link style={styles.button} href="/Account" asChild>
                <Image resizeMode="contain" style={styles.img} source={accountIcon}/>
            </Link>
        </SafeAreaView>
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
        width: '25%',
        height: '100%',
        justifyContent: "center",
        alignItems: "center"
    },
    img: {
        height: '50%',
        aspectRatio: 1
    }
})


export default Navigator