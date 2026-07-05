import { StyleSheet, View, Text, SafeAreaView, Dimensions} from "react-native";
import { Link } from "expo-router";
import { useState } from "react";


const Account = () => {


    let [profileInfo, setProfileInfo] = useState({
        image: "",
        username: "",

    })


    useEffect(() => {
            let isMounted = true;
            const checkExistence = async () => {
                try{
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        const res = await fetch("http://192.168.100.10:5432/user/getProfile", {
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            //data
                            return;
                        }
    
                    }
    
                    const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                    if(userRefreshToken){
                        const res = await fetch("http://192.168.100.10:5432/user/getProfile", {
                            headers: {
                                'Authorization': `Bearer ${userRefreshToken}`
                            }
                        });
                        if(res.ok) {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            //data
                            return;
                        }
                    } 

                    await Promise.all([
                        SecureStore.deleteItemAsync("user_access_token"),
                        SecureStore.deleteItemAsync("user_refresh_token")
                    ]);
                    if(isMounted) router.replace("/(auth)/Login");
                    
                } catch(e) {
                    if(isMounted) router.replace("/(auth)/Login");
                }    
                
            }
    
            checkExistence();

            return () => {
                isMounted = false;
            };
            
        }, []);

    

    return(
        <SafeAreaView style={styles.container}>
            <Text style={styles.text}>Heloooo</Text>
        </SafeAreaView>
    );
}

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;


const styles = StyleSheet.create({
  
});


export default Account