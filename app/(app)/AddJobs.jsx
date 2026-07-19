import { StyleSheet, View, Text, Dimensions, FlatList} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useState, useEffect, use } from "react";
import * as SecureStore from "expo-secure-store"
import JobCard from "./JobCard";

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const AddJobs = () => {


    let [jobs, setJobs] = useState([{title: "helo", description: "qfqfbçfqf"}, {title: "qfiuf", description: "qfiyufyqbfqfbfqyz"},
        {title: "helo", description: "qfqfbçfqf"}, {title: "qfiuf", description: "qfiyufyqbfqfbfqyz"},
        {title: "helo", description: "qfqfbçfqf"}, {title: "qfiuf", description: "qfiyufyqbfqfbfqyz"},
        {title: "helo", description: "qfqfbçfqf"}, {title: "qfiuf", description: "qfiyufyqbfqfbfqyz"},
        {title: "helo", description: "qfqfbçfqf"}, {title: "qfiuf", description: "qfiyufyqbfqfbfqyz"}
    ]);

    const router = useRouter();

    console.log("added jobs page");

    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        const res = await fetch("http://192.168.100.10:5432/fetchJobs", {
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
                        const res = await fetch("http://192.168.100.10:5432/fetchJobs", {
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

    

    return(
        <SafeAreaProvider>
            <SafeAreaView style={styles.container}>
                <FlatList data={jobs} renderItem={({item}) => <JobCard title={item.title} description={item.description} />} 
                keyExtractor={(item, index) => index.toString()} />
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
        flex: 1
    }

});


export default AddJobs