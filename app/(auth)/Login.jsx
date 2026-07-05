import { useState } from "react";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground } from "react-native"
import { useRouter } from "expo-router";
import loginBG from '../../assets/bgs/loginBG.png'
import * as SecureStore from 'expo-secure-store';
import Error from './Error'




const Login = () => {

    const router = useRouter();

    let [email, setEmail] = useState("");
    let [password, setPassword] = useState("");
    let [error, setError] = useState(false);
    let [errorMessage, setErrorMessage] = useState("");

    const login = async () => {
        if(email.length === 0 || password.length === 0) return;
        try{
            const loginResponse = await fetch("http://192.168.100.10:5432/user/login", {
                method: "POST",
                body: JSON.stringify({email: email, password: password})
            });
            if(!loginResponse.ok){
                setError(true);
                setErrorMessage(await loginResponse.text());
            } else {
                const t = await loginResponse.json();
                await SecureStore.setItemAsync("user_refresh_token", t.refreshToken);
                await SecureStore.setItemAsync("user_access_token", t.accessToken);
                router.replace("/(app)/");
            }

        } catch(e) {
            setError(true);
            setErrorMessage(loginResponse.text());
        }
        
    }

    return(
        <View style={styles.container}>
            {error && <Error error={errorMessage}/>}
            <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>

                <View style={styles.innerContainer}>
                    <TextInput style={styles.input} placeholder="Something@mail.com"
                    value={email} placeholderTextColor="#979797"
                    onChangeText={(value) => setEmail(value)}/>

                    <TextInput style={styles.input} placeholder="Password"
                    value={password} placeholderTextColor="#979797"
                    secureTextEntry={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="password"
                    onChangeText={(value) => setPassword(value)}/>

                    <Pressable onPress={login} style={styles.loginButton}>
                        <Text style={{color: "#000000"}}>Login</Text>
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

    loginButton: {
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


export default Login