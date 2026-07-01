import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground } from "react-native"
import loginBG from '../../assets/bgs/loginBG.png'
import * as SecureStore from 'expo-secure-store';
import Error from "./Error";



const Register = () => {

    let [info, setInfo] = useState({
        email: "",
        password: "",
        username: "",
        role: "candidate",
        birth_day: 1,
        birth_month: 1,
        birth_year: 1970
    });
    let [error, setError] = useState(false);
    let [errorMessage, setErrorMessage] = useState("");

    const router = useRouter();

    const register = async () => {
        if(email.length === 0 || password.length === 0 || username.length === 0) return;
        try{
            const registerResponse = await fetch("http://192.168.100.10:5432/user/register", {
                method: "POST",
                body: JSON.stringify(info)
            });
            if(!registerResponse.ok){
                setError(true);
                setErrorMessage(registerResponse.text());
            } else {
                const t = await registerResponse.json();
                await SecureStore.setItemAsync("user_refresh_token", t.refreshToken);
                await SecureStore.setItemAsync("user_access_token", t.accessToken);
                router.replace("/(app)/");
            }

        } catch(e) {
            setError(true);
            setErrorMessage("Connection Timeout");
        }
        
    }

    return(
        <View style={styles.container}>
            {error && <Error error={errorMessage}/>}
            <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>

                <View style={styles.innerContainer}>
                    <TextInput style={styles.input} placeholder="Something@mail.com"
                    value={info.email} placeholderTextColor="#979797"
                    onChangeText={(value) => setInfo({...info, email: value})}/>

                    <TextInput style={styles.input} placeholder="Guest"
                    value={info.username} placeholderTextColor="#979797"
                    onChangeText={(value) => setInfo({...info, username: value})}/>

                    <TextInput style={styles.input} placeholder="Password"
                    value={info.password} placeholderTextColor="#979797"
                    secureTextEntry={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="password"
                    onChangeText={(value) => setInfo({...info, password: value})}/>

                    <Pressable onPress={login} style={styles.registerButton}>
                        <Text style={{color: "#000000"}}>Register</Text>
                    </Pressable>

                </View>
            </ImageBackground>
        </View>
    )
}

const {height: windowHeight, width: windowWidth} = Dimensions.get("window");


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffffff"
    },
    innerContainer: {
        width: windowWidth,
        height: windowHeight*0.3,
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: "column"
    },

    input: {
        width: "70%",
        height: "27%",
        backgroundColor: "#ffffff",
        padding: 5,
        margin: 10,
        borderColor: "#000000",
        borderRadius: 4,
        borderStyle: "solid",
        borderWidth: 1,
        color: "#000000",
        justifyContent: "center",
        alignItems: "center",
        padding: 5
    },

    registerButton: {
        width: "30%",
        height: "27%",
        backgroundColor: "#ffffff",
        padding: 5,
        margin: 10,
        borderColor: "#000000",
        borderRadius: 20,
        borderStyle: "solid",
        borderWidth: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    bg: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    }

});


export default Register