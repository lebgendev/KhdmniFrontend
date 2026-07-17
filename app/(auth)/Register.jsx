import { useState } from "react";
import { useRouter, Link } from "expo-router";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground, ScrollView } from "react-native"
import loginBG from '../../assets/bgs/loginBG.png'
import * as SecureStore from 'expo-secure-store';
import Error from "../Error";
import { ActivityIndicator } from "react-native-web";
import { sendIntent } from "expo-linking";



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
            const registerResponse = await fetch("http://192.168.100.10:5432/user/register", {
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

    return(
        <View style={styles.container}>
            <ImageBackground source={loginBG} resizeMode="cover" style={styles.bg}>
                <Error error={errorMessage}/>

                <View style={styles.innerContainer}>
                    <TextInput style={styles.input} placeholder="Email"
                    value={info.email} placeholderTextColor="#979797"
                    onChangeText={(value) => setInfo({...info, email: value})}/>

                    <TextInput style={styles.input} placeholder="Username"
                    value={info.username} placeholderTextColor="#979797"
                    onChangeText={(value) => setInfo({...info, username: value})}/>

                    <TextInput style={styles.input} placeholder="Password"
                    value={info.password} placeholderTextColor="#979797"
                    secureTextEntry={true}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="password"
                    onChangeText={(value) => setInfo({...info, password: value})}/>

                    <Text style={[styles.defaultText, {borderBottomColor: "#000000", borderBottomWidth: 1}]}>Choose your role</Text>

                    <View style={styles.cont}>
                        <Pressable onPress={() => setInfo({...info, role: "candidate"})} style={styles.btn}>
                            <Text style={[styles.defaultText, {fontSize: 14}]}>Candidate</Text>
                        </Pressable>
                        <Pressable onPress={() => setInfo({...info, role: "employer"})} style={styles.btn}>
                            <Text style={[styles.defaultText, {fontSize: 14}]}>Employer</Text>
                        </Pressable>
                        <Pressable onPress={() => setInfo({...info, role: "company"})} style={styles.btn}>
                            <Text style={[styles.defaultText, {fontSize: 14}]}>Company</Text>
                        </Pressable>
                    </View>

                    <Text style={[styles.defaultText, {borderBottomColor: "#000000", borderBottomWidth: 1}]}>Enter Birth/Founding Date</Text>


                    <View style={styles.cont}>
                        <TextInput
                        style={{borderColor: "#000000", borderWidth: 1, margin: 10, width: 50, textAlign: "center"}}
                        placeholder="DD"
                        keyboardType="number-pad"
                        inputMode="numeric"
                        maxLength={2}
                        textContentType="birthdateDay"
                        autoComplete="birthdate-day"
                        onChangeText={(value) => setInfo({...info, birth_day: Number(value)})}
                        />
                        <TextInput
                        style={{borderColor: "#000000", borderWidth: 1, margin: 10, width: 50, textAlign: "center"}}
                        placeholder="MM"
                        keyboardType="number-pad"
                        inputMode="numeric"
                        maxLength={2}
                        textContentType="birthdateMonth"
                        autoComplete="birthdate-month"
                        onChangeText={(value) => setInfo({...info, birth_month: Number(value)})}
                        />
                        <TextInput
                        style={{borderColor: "#000000", borderWidth: 1, margin: 10, width: 100, textAlign: "center"}}
                        placeholder="YYYY"
                        keyboardType="number-pad"
                        inputMode="numeric"
                        maxLength={4}
                        textContentType="birthdateYear"
                        autoComplete="birthdate-year"
                        onChangeText={(value) => setInfo({...info, birth_year: Number(value)})}
                        />
                    </View>

                    {loading && <Pressable style={styles.btn}>
                        <Text style={styles.defaultText}>Loading</Text>
                    </Pressable>}

                    {!loading && <Pressable onPress={register} style={styles.btn}>
                        <Text style={styles.defaultText}>Register</Text>
                    </Pressable>}

                    <View style={{flexDirection: "row"}}>
                        <Text>Already have an account?</Text>
                        <Link style={{color: "#5b0097", marginLeft: 5}} href="/(auth)/Login">Login</Link>
                    </View>

                </View>
            </ImageBackground>
        </View>
    )
}

const {height: windowHeight, width: windowWidth} = Dimensions.get("window");


const styles = StyleSheet.create({

    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },

    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#ffffff",
        minHeight: windowHeight
    },
    innerContainer: {
        width: windowWidth,
        minHeight: windowHeight*0.5,
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: "column",
        marginVertical: 20
    },

    input: {
        width: "70%",
        height: windowHeight*0.1,
        maxHeight: 50,
        maxWidth: 350,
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

    cont: {
        width: "70%",
        height: windowHeight*0.1,
        padding: 5,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row"
    },

    btn: {
        width: windowWidth*0.25,
        height: windowHeight*0.06,
        maxWidth: 150,
        backgroundColor: "#ffffff",
        padding: 5,
        margin: 10,
        borderColor: "#000000",
        borderRadius: 5,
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