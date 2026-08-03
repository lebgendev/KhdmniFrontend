import { StyleSheet, View, Text, Dimensions, FlatList, Pressable} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useState, useEffect, use } from "react";
import * as SecureStore from "expo-secure-store"
import JobCard from "./JobCard";
import AddJobMenu from "./addJobMenu";
import Error from "../Error";
import { BASE_URL } from "../../src/config/BASE_URL";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const AddJobs = () => {

    let [errorMessage, setErrorMessage] = useState({message: ""});


    let [jobs, setJobs] = useState([]);

    let [add, setAdd] = useState(false);

    const router = useRouter();

    console.log("added jobs page");

    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        const res = await fetch(`${BASE_URL}/fetchJobs`, {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            console.log(user, " ---------- ");
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            setJobs([...jobs, ...user.data]);
                            return;
                        }  else {
                            console.log(await res.text());
                            console.log("HE AINT OK");
                        }
    
                    } else {
                        console.log("invalid token access");
                    }

                    console.log("access token null");
    
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch(`${BASE_URL}/fetchJobs`, {
                            method: "GET",
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            setJobs([...jobs, ...user.data]);
                            return;
                        } else {
                            console.log("invalid refresh token");
                        }
                    } 

                    await Promise.all([
                        SecureStore.deleteItemAsync("user_access_token"),
                        SecureStore.deleteItemAsync("user_refresh_token")
                    ]);
                    console.log("failed to verify tokens");
                    if(isMounted) router.replace("/(auth)/Login");
                    
                } catch(e) {
                    console.log("failed to get tokens");
                    console.log(e);
                    if(isMounted) router.replace("/(auth)/Login");
                }    
                
            }
    
            checkExistence();

            return () => {
                isMounted = false;
            };
            
        }, []);


        const header = () => (
            <View style={{width: windowWidth, height: windowHeight*0.2, justifyContent: "center", alignItems: "center"}}>
                <Text style={[styles.defaultText, {fontSize: 25, fontWeight: "bold"}]}>Posted Jobs</Text>
            </View>
        )
    

    

    return(
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <Error error={errorMessage}></Error>
                
                <FlatList contentContainerStyle={styles.list} data={jobs} renderItem={({item, index}) => <JobCard title={item.title} description={item.description} index={index} />} 
                keyExtractor={(item, index) => index.toString()} ListHeaderComponent={header}/>
                
                <Pressable onPress={() => setAdd(true)} style={[{justifyContent: "center", alignItems: "center"}, styles.addButton]}>
                    <Text>add</Text>
                </Pressable>
                {add && <AddJobMenu cancel={() => setAdd(false)} setErrorMessage={(error) => setErrorMessage(error)} setJobs={(object) => setJobs([...jobs, object])}/>}
            </SafeAreaView>
        </SafeAreaProvider>
    );
}



const styles = StyleSheet.create({
    defaultText: {
        fontFamily: "Satoshi-Variable",
        fontSize: 17,
        color: "#000000"
    },
    titleText: {
        marginTop: 35,
        marginBottom: 10,
        fontSize: 20, fontWeight: "bold", textAlign: "left", width: windowWidth*0.8
    },
    container: {
        backgroundColor: "#ffffff",
        flex: 1,
        paddingBottom: 60
    },
    list: {
        justifyContent: "center",
        alignItems: "center"
    },
    addButton: {
        position: "absolute",
        bottom: 0,
        right: 0,
        marginBottom: 110,
        marginRight: 20,
        backgroundColor: '#ffffff',
        width: windowWidth*0.2,
        aspectRatio: 1,
        borderWidth: 1,
        borderColor: "#000000",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: windowWidth*0.1
    }

});


export default AddJobs