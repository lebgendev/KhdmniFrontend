import { useState } from "react";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground } from "react-native"
import { useRouter, Link } from "expo-router";
import loginBG from '../../assets/bgs/loginBG.png'
import * as SecureStore from 'expo-secure-store';
import Error from '../Error'

import {BASE_URL} from "../../src/config/BASE_URL"




const Login = () => {

    const router = useRouter();

    let [email, setEmail] = useState("");
    let [password, setPassword] = useState("");
    let [errorMessage, setErrorMessage] = useState({message: ""});

    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const login = async () => {
        if(email.length === 0 || password.length === 0){
            setErrorMessage({message: "Every box should be filled!"});
            return;
        }

        if(!validateEmail(email)){
            setErrorMessage({ message: "Email is invalid!"});
            return;
        }
        try{
            const loginResponse = await fetch(`${BASE_URL}/user/login`, {
                method: "POST",
                headers: {
                   'Content-Type': 'application/json', 
                },
                body: JSON.stringify({email: email, password: password})
            });
            if(!loginResponse.ok){
                setErrorMessage({message: await loginResponse.text()});
            } else {
                const t = await loginResponse.json();
                await SecureStore.setItemAsync("user_refresh_token", t.refreshToken);
                await SecureStore.setItemAsync("user_access_token", t.accessToken);
                console.log(t.accessToken, t.refreshToken);
                router.replace("/(app)/");
            }

        } catch(e) {
            console.log(e);
            setErrorMessage({message: "Something went wrong"});
        }
        
    }

    return(
        <View style={styles.container}>
            
            <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                <Error error={errorMessage}/>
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

                    <View style={{flexDirection: "row"}}>
                        <Text>Don't have an account?</Text>
                        <Link style={{color: "#5b0097", marginLeft: 5}} href="/(auth)/Register">Register</Link>
                    </View>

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