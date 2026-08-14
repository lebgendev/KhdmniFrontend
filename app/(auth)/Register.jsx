import { useState } from "react";
import { useRouter, Link } from "expo-router";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground, Image, ScrollView } from "react-native"
import loginBG from '../../assets/bgs/authBG.png'
import * as SecureStore from 'expo-secure-store';
import Error from "../Error";
import yesshow from '../../assets/icons/show.png';
import noshow from '../../assets/icons/noshow.png';

import {BASE_URL} from "../../src/config/BASE_URL"

const {height: windowHeight, width: windowWidth} = Dimensions.get("window");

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
    let [errorMessage, setErrorMessage] = useState({message: ""});
    let [loading, setLoading] = useState(false);
    let [show, setShow] = useState(false);
    let [index, setIndex] = useState(0);

    const router = useRouter();

    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const register = async () => {
        setLoading(true);
        if(info.email.length === 0 || info.password.length === 0 || info.username.length === 0){
            setErrorMessage({ message: "Every box should be filled!"});
            setTimeout(() => {
                setLoading(false);
            }, 1000);
            return;
        }

        if(!validateEmail(info.email)){
            setErrorMessage({message: "Email is invalid!"});
            setLoading(false);
            return;
        }

        if(info.role !== "candidate" && info.role !== "employer" && info.role !== "company"){
            setErrorMessage({message: "Role is invalid!"});
            setLoading(false);
            return;
        }

        try{
            const registerResponse = await fetch(`${BASE_URL}/user/register`, {
                method: "POST",
                headers: {
                   'Content-Type': 'application/json', 
                },
                body: JSON.stringify(info)
            });
            if(!registerResponse.ok){
                setErrorMessage({message: await registerResponse.text()});
                setLoading(false);
            } else {
                const t = await registerResponse.json();
                await SecureStore.setItemAsync("user_refresh_token", t.refreshToken);
                await SecureStore.setItemAsync("user_access_token", t.accessToken);
                router.replace("/(app)/");
            }

        } catch(e) {
            setErrorMessage({ message: "Connection Timeout"});
            setLoading(false);
        }
    }

    if(index === 0){
        return(
            <View style={styles.container}>
                <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                    <Error error={errorMessage}/>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoBox}>
                            <Text style={styles.defaultText}>Logo</Text>
                        </View>
                    </View>
                    <View style={styles.innerContainer}>
                        <Text style={[styles.defaultText, {fontSize: 32, marginBottom: 15}]}>
                            Sign up
                        </Text>
                        <View style={styles.box}>
                            <Text style={styles.defaultText}>E-mail</Text>
                            <TextInput style={[styles.defaultText, styles.input]} placeholder="Something@mail.com"
                            value={info.email} placeholderTextColor="#979797"
                            autoCapitalize="none"
                            onChangeText={(value) => setInfo({...info, email: value})}/>
                        </View>
                        <Pressable onPress={() => setIndex(prev => prev+1)} style={styles.loginButton}>
                            <Text style={styles.defaultText}>Continue</Text>
                        </Pressable>
                        <View style={{flexDirection: "row", marginTop: 10}}>
                            <Text style={styles.defaultText}>Already have an account?</Text>
                            <Link style={[styles.defaultText, {color: "#5b0097", marginLeft: 5}]} href="/(auth)/Login">Login</Link>
                        </View>
                    </View>
                </ImageBackground>
            </View>
        )
    }

    if(index === 1){
        return(
            <View style={styles.container}>
                <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                    <Error error={errorMessage}/>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoBox}>
                            <Text style={styles.defaultText}>Logo</Text>
                        </View>
                    </View>
                    <View style={styles.innerContainer}>
                        <Text style={[styles.defaultText, {fontSize: 32, marginBottom: 15}]}>
                            Sign up
                        </Text>
                        <View style={styles.box}>
                            <Text style={styles.defaultText}>Username</Text>
                            <TextInput style={[styles.defaultText, styles.input]} placeholder="Username"
                            value={info.username} placeholderTextColor="#979797"
                            autoCapitalize="none"
                            onChangeText={(value) => setInfo({...info, username: value})}/>
                        </View>
                        <Pressable onPress={() => setIndex(prev => prev+1)} style={styles.loginButton}>
                            <Text style={styles.defaultText}>Continue</Text>
                        </Pressable>
                        <View style={{flexDirection: "row", marginTop: 10}}>
                            <Text style={styles.defaultText}>Forgot Something?</Text>
                            <Pressable style={{marginHorizontal: 5}} onPress={() => setIndex(prev => prev-1)}>
                                <Text style={[styles.defaultText, {color: "#5b0097"}]}>Go Back</Text>
                            </Pressable>
                        </View>
                    </View>
                </ImageBackground>
            </View>
        )
    }

    if(index === 2){
        return(
            <View style={styles.container}>
                <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                    <Error error={errorMessage}/>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoBox}>
                            <Text style={styles.defaultText}>Logo</Text>
                        </View>
                    </View>
                    <View style={styles.innerContainer}>
                        <Text style={[styles.defaultText, {fontSize: 32, marginBottom: 15}]}>
                            Sign up
                        </Text>
                        <View style={styles.box}>
                            <Text style={styles.defaultText}>Password</Text>
                            <View style={[styles.input, {flexDirection: "row", justifyContent: "center", alignItems: "center", padding: 0, margin: 5}]}>
                                <TextInput style={[styles.defaultText, {width: "80%", height: "100%", padding: 10, margin: 0}]} placeholder="Password"
                                    value={info.password} placeholderTextColor="#979797"
                                    secureTextEntry={!show}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    textContentType="password"
                                    onChangeText={(value) => setInfo({...info, password: value})}/>
                                <Pressable onPress={() => setShow(prev => !prev)} style={{height: "100%", width: "20%", justifyContent: "center", alignItems: "center"}}>
                                    <Image source={show ? noshow : yesshow} style={{height: "50%", aspectRatio: 1}} />
                                </Pressable>
                            </View>
                        </View>
                        <Pressable onPress={() => setIndex(prev => prev+1)} style={styles.loginButton}>
                            <Text style={styles.defaultText}>Continue</Text>
                        </Pressable>
                        <View style={{flexDirection: "row", marginTop: 10}}>
                            <Text style={styles.defaultText}>Forgot Something?</Text>
                            <Pressable style={{marginHorizontal: 5}} onPress={() => setIndex(prev => prev-1)}>
                                <Text style={[styles.defaultText, {color: "#5b0097"}]}>Go Back</Text>
                            </Pressable>
                        </View>
                    </View>
                </ImageBackground>
            </View>
        )
    }

    if(index === 3){
        return(
            <View style={styles.container}>
                <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                    <Error error={errorMessage}/>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoBox}>
                            <Text style={styles.defaultText}>Logo</Text>
                        </View>
                    </View>
                    <View style={styles.innerContainer}>
                        <Text style={[styles.defaultText, {fontSize: 32, marginBottom: 15}]}>
                            Sign up
                        </Text>
                        <View style={[styles.box, {height: 'auto'}]}>
                            <Text style={styles.defaultText}>Choose your role</Text>
                            <View style={{flexDirection: "row", justifyContent: "space-between", marginTop: 5}}>
                                <Pressable onPress={() => setInfo({...info, role: "candidate"})} style={[styles.roleBtn, info.role === "candidate" && styles.selectedRole]}>
                                    <Text style={[styles.defaultText, {fontSize: 14}]}>Candidate</Text>
                                </Pressable>
                                <Pressable onPress={() => setInfo({...info, role: "employer"})} style={[styles.roleBtn, info.role === "employer" && styles.selectedRole]}>
                                    <Text style={[styles.defaultText, {fontSize: 14}]}>Employer</Text>
                                </Pressable>
                                <Pressable onPress={() => setInfo({...info, role: "company"})} style={[styles.roleBtn, info.role === "company" && styles.selectedRole]}>
                                    <Text style={[styles.defaultText, {fontSize: 14}]}>Company</Text>
                                </Pressable>
                            </View>
                        </View>
                        <Pressable onPress={() => setIndex(prev => prev+1)} style={styles.loginButton}>
                            <Text style={styles.defaultText}>Continue</Text>
                        </Pressable>
                        <View style={{flexDirection: "row", marginTop: 10}}>
                            <Text style={styles.defaultText}>Forgot Something?</Text>
                            <Pressable style={{marginHorizontal: 5}} onPress={() => setIndex(prev => prev-1)}>
                                <Text style={[styles.defaultText, {color: "#5b0097"}]}>Go Back</Text>
                            </Pressable>
                        </View>
                    </View>
                </ImageBackground>
            </View>
        )
    }

    return(
        <View style={styles.container}>
            <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                <Error error={errorMessage}/>
                
                <View style={styles.logoContainer}>
                    <View style={styles.logoBox}>
                        <Text style={styles.defaultText}>Logo</Text>
                    </View>
                </View>

                <View style={styles.innerContainer}>
                    <ScrollView 
                        contentContainerStyle={{alignItems: "center", paddingBottom: 40}} 
                        showsVerticalScrollIndicator={false}
                    >
                        <Text style={[styles.defaultText, {fontSize: 32, marginBottom: 15}]}>
                            Sign up
                        </Text>

                        <View style={[styles.box, {height: 'auto', marginBottom: 10}]}>
                            <Text style={styles.defaultText}>Birth / Founding Date</Text>
                            <View style={{flexDirection: "row", justifyContent: "space-between", marginTop: 5}}>
                                <TextInput
                                    style={[styles.defaultText, styles.dateInput, {width: '28%'}]}
                                    placeholder="DD"
                                    placeholderTextColor="#979797"
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    onChangeText={(value) => setInfo({...info, birth_day: Number(value)})}
                                />
                                <TextInput
                                    style={[styles.defaultText, styles.dateInput, {width: '28%'}]}
                                    placeholder="MM"
                                    placeholderTextColor="#979797"
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    onChangeText={(value) => setInfo({...info, birth_month: Number(value)})}
                                />
                                <TextInput
                                    style={[styles.defaultText, styles.dateInput, {width: '38%'}]}
                                    placeholder="YYYY"
                                    placeholderTextColor="#979797"
                                    keyboardType="number-pad"
                                    maxLength={4}
                                    onChangeText={(value) => setInfo({...info, birth_year: Number(value)})}
                                />
                            </View>
                        </View>

                        <Pressable onPress={register} style={styles.loginButton} disabled={loading}>
                            <Text style={styles.defaultText}>{loading ? "Loading..." : "Register"}</Text>
                        </Pressable>

                        <View style={{flexDirection: "row", marginTop: 10}}>
                            <Text style={styles.defaultText}>Forgot Something?</Text>
                            <Pressable style={{marginHorizontal: 5}} onPress={() => setIndex(prev => prev-1)}>
                                <Text style={[styles.defaultText, {color: "#5b0097"}]}>Go Back</Text>
                            </Pressable>
                        </View>
                    </ScrollView>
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
    logoContainer: {
        height: windowHeight*0.2, 
        justifyContent: "center", 
        alignItems: "center"
    },
    logoBox: {
        height: "50%", 
        aspectRatio: 1, 
        backgroundColor: "#fff", 
        borderRadius: 15, 
        justifyContent: "center", 
        alignItems: "center"
    },
    innerContainer: {
        backgroundColor: "#fff",
        width: windowWidth,
        height: windowHeight*0.8,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        paddingTop: 30,
        paddingHorizontal: 40,
        alignItems: "center"
    },
    bg: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        width: "100%"
    },
    box: {
        margin: 5,
        width: windowWidth*0.8,
        marginBottom: 15
    },
    input: {
        padding: 10,
        width: "100%",
        height: "30%",
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 20
    },
    dateInput: {
        padding: 10,
        height: 50,
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 20,
        textAlign: "center"
    },
    roleBtn: {
        width: "30%",
        paddingVertical: 10,
        marginHorizontal: 3,
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center"
    },
    selectedRole: {
        borderColor: "#00d103",
        borderWidth: 2
    },
    loginButton: {
        padding: 10,
        paddingHorizontal: 30,
        margin: 15,
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center"
    }
});

export default Register;