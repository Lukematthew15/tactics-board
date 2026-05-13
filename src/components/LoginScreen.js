import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Platform, useWindowDimensions } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase'; 

export default function LoginScreen({ theme }) {
  const { height } = useWindowDimensions();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

const handleAuth = async () => {
    if (!email || !password) {
        setErrorMsg("Please enter both email and password.");
        return;
    }
    
    setLoading(true);
    setErrorMsg('');

    try {
        if (isRegistering) {
            console.log("Attempting to CREATE account for:", email);
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            console.log("Account created successfully!", userCredential.user);
        } else {
            console.log("Attempting to SIGN IN for:", email);
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            console.log("Signed in successfully!", userCredential.user);
        }
    } catch (error) {
        console.error("FIREBASE AUTH ERROR:", error); // <-- THIS WILL TELL US EVERYTHING
        let formattedError = error.message ? error.message.replace('Firebase: ', '') : 'Unknown error occurred';
        setErrorMsg(formattedError);
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        
        <View style={styles.headerContainer}>
            <Text style={[styles.title, { color: theme.text }]}>Coach OS</Text>
            <Text style={{ color: theme.primary, fontWeight: 'bold', letterSpacing: 2, marginTop: 5 }}>PRO</Text>
        </View>

        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            {isRegistering ? "Create your coaching account" : "Sign in to access your sessions"}
        </Text>

        <TextInput 
            style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text }]}
            placeholder="Email Address"
            placeholderTextColor={theme.textMuted}
            value={email}
            onChangeText={(t) => { setEmail(t); setErrorMsg(''); }}
            autoCapitalize="none"
            keyboardType="email-address"
        />

        <TextInput 
            style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text }]}
            placeholder="Password"
            placeholderTextColor={theme.textMuted}
            value={password}
            onChangeText={(t) => { setPassword(t); setErrorMsg(''); }}
            secureTextEntry
        />

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TouchableOpacity 
            style={[styles.loginBtn, { backgroundColor: theme.primary }]}
            onPress={handleAuth}
            disabled={loading}
        >
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.loginBtnText}>{isRegistering ? "Create Account" : "Sign In"}</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => { setIsRegistering(!isRegistering); setErrorMsg(''); }} style={{ marginTop: 25, alignItems: 'center' }}>
            <Text style={{ color: theme.textMuted }}>
                {isRegistering ? "Already have an account? " : "Don't have an account? "}
                <Text style={{ color: theme.primary, fontWeight: 'bold' }}>
                    {isRegistering ? "Sign In" : "Register here"}
                </Text>
            </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 400, borderRadius: 24, borderWidth: 1, padding: 40, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20 },
  headerContainer: { alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 30 },
  input: { borderWidth: 1, borderRadius: 12, padding: 15, fontSize: 16, marginBottom: 15, outlineStyle: 'none' },
  loginBtn: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  loginBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  errorText: { color: '#ef4444', marginBottom: 15, textAlign: 'center', fontSize: 14, fontWeight: 'bold' }
});