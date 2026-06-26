import { StyleSheet, View, Text, SafeAreaView, Dimensions} from "react-native";
import { Link } from "expo-router";


const About = () => {
    return(
      <>
        <SafeAreaView style={styles.container}>
            <Text style={[styles.text, {color: "#000000"}]}>ABOUTUUTUTU</Text>
        </SafeAreaView>
        <SafeAreaView style={styles.container2}>
            <View>
              <Link style={styles.text} href={"/"}>
                Home
              </Link>
            </View>
            <View>
              <Link style={styles.text} href={"/about"}>
                About
              </Link>
            </View>
            <View></View>
        </SafeAreaView>
      </>
    );
}

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;


const styles = StyleSheet.create({
  container: {
    height: windowHeight*0.2,
    width: windowWidth, 
    position: "absolute",
    top: 0,
    backgroundColor: "#ffffff", 
    justifyContent: "center",    
    alignItems: "center",      
  },
  container2: {
    height: windowHeight*0.2,
    width: windowWidth, 
    position: "absolute",
    bottom: 0,
    backgroundColor: "#000000", 
    justifyContent: "center",    
    alignItems: "center",      
  },
  text: {
    color: "#ffffff",            
    fontSize: 24,
  }
});


export default About