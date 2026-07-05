import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, View, Text, TextInput, Dimensions, Pressable, ImageBackground, ScrollView } from "react-native"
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
                setErrorMessage(await registerResponse.text());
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
        <ScrollView style={styles.container}>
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

                    <View style={styles.cont}>
                        <Pressable onPress={login} style={styles.btn}>
                            <Text style={{color: "#000000"}}>Candidate</Text>
                        </Pressable>
                        <Pressable onPress={login} style={styles.btn}>
                            <Text style={{color: "#000000"}}>Employer</Text>
                        </Pressable>
                        <Pressable onPress={login} style={styles.btn}>
                            <Text style={{color: "#000000"}}>Company</Text>
                        </Pressable>
                    </View>

                    <Pressable onPress={login} style={styles.btn}>
                        <Text style={{color: "#000000"}}>Register</Text>
                    </Pressable>

                </View>
            </ImageBackground>
        </ScrollView>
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
        minHeight: windowHeight*0.5,
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: "column",
        marginVertical: 20
    },

    input: {
        width: "70%",
        height: windowHeight*0.1,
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
        justifyContent: "space-around",
        alignItems: "center"
    },

    btn: {
        width: windowWidth*0.3,
        height: windowHeight*0.1,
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