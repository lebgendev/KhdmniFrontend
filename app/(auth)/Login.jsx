import { useState } from "react";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground, Image } from "react-native"
import { useRouter, Link } from "expo-router";
import loginBG from '../../assets/bgs/authBG.png'
import * as SecureStore from 'expo-secure-store';
import Error from '../Error'
import yesshow from '../../assets/icons/show.png';
import noshow from '../../assets/icons/noshow.png'

import {BASE_URL} from "../../src/config/BASE_URL"




const {height: windowHeight, width: windowWidth} = Dimensions.get("window");

const Login = () => {

    const router = useRouter();

    let [email, setEmail] = useState("");
    let [password, setPassword] = useState("");
    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [show, setShow] = useState(false);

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
                <View style={{height: windowHeight*0.2, justifyContent: "center", alignItems: "center"}}>
                    <View style={{height: "50%", aspectRatio: 1, backgroundColor: "#fff", borderRadius: 15, justifyContent: "center", alignItems: "center"}}>
                        <Text>Logo</Text>
                    </View>
                </View>
                <View style={styles.innerContainer}>
                    <Text style={[styles.defaultText, {fontSize: 40}]}>
                        Sign in
                    </Text>

                    <View style={styles.box}>
                        <Text style={styles.defaultText}>E-mail</Text>
                        <TextInput style={[styles.defaultText, styles.input]} placeholder="Something@mail.com"
                        value={email} placeholderTextColor="#979797"
                        onChangeText={(value) => setEmail(value)}/>
                    </View>
                    <View style={styles.box}>
                        <Text style={styles.defaultText}>Password</Text>
                        <View style={[styles.input, {flexDirection: "row", justifyContent: "center", alignItems: "center"}]}>
                            <TextInput style={[styles.defaultText, {width: "80%", height: "100%", padding: 10, margin: 0}]} placeholder="Password"
                                value={password} placeholderTextColor="#979797"
                                secureTextEntry={!show}
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="password"
                                onChangeText={(value) => setPassword(value)}/>
                            <Pressable onPress={() => setShow(prev => !prev)} style={{height: "100%", width: "20%", justifyContent: "center", alignItems: "center"}}>
                                <Image source={show ? noshow : yesshow} style={{height: "50%", aspectRatio: 1}}></Image>
                            </Pressable>
                        </View>
                        
                    </View>
                    <Pressable onPress={login} style={styles.loginButton}>
                        <Text style={styles.defaultText}>Login</Text>
                    </Pressable>

                    <View style={{flexDirection: "row"}}>
                        <Text style={styles.defaultText}>Don't have an account?</Text>
                        <Link style={[styles.defaultText, {color: "#5b0097"}]} href="/(auth)/Register">Register</Link>
                    </View>
                    {/* 

                    

                    

                     */}

                </View>
            </ImageBackground>
        </View>
    )
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffffff"
    },
    defaultText:{
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000",
        margin: 5
    },
    innerContainer: {
        backgroundColor: "#fff",
        width: windowWidth,
        height: windowHeight*0.8,
        justifyContent: "left",
        alignItems: "center",
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        padding: 40
    },
    bg: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    box: {
        margin: 5,
        width: windowWidth*0.8,
        height: windowHeight*0.1,
        marginBottom: 20
    },
    input: {
        padding: 10,
        width: "100%",
        height: "80%",
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 20
    },
    loginButton: {
        padding: 10,
        paddingHorizontal: 20,
        margin: 20,
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 15,

    }


});


export default Login