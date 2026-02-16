# FinanzasPers

**FinanzasPers** es una aplicación multiplataforma de vanguardia para la gestión de finanzas personales, diseñada con un enfoque en la estética premium y la inteligencia artificial local.

[![GitHub release](https://img.shields.io/github/v/release/RubenGarcia11/FinanzasPersonales?color=blueviolet)](https://github.com/RubenGarcia11/FinanzasPersonales/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Expo](https://img.shields.io/badge/Maintained%20with-Expo-000000.svg?style=flat&logo=expo)](https://expo.dev/)

---

## 🌟 Visión del Proyecto

FinanzasPers no es solo un gestor de gastos; es una experiencia visual. Utiliza una estética **Glassmorphism** que simula paneles de cristal esmerilado con iluminación dinámica, micro-animaciones y un motor de IA que permite procesar recibos sin enviar datos a la nube.

---

## 🚀 Características Técnicas Destacadas

### 1. Inteligencia Artificial Local (Ollama)
La aplicación integra un cliente para **Ollama**, permitiendo el uso de modelos de visión como **Qwen2-VL** directamente.

```typescript
// Fragmento de src/lib/ollama.ts
export async function processTicketWithOllama(imageUri: string, model = 'qwen2-vl:7b') {
    const base64Image = await readFileAsBase64(imageUri);
    const prompt = `Analyze this receipt/ticket image and extract... {
      "category": "one of: food, transport...",
      "amount": total amount as number,
      "merchant": business name
    } (Return ONLY raw JSON)`;

    const response = await fetch(`${serverUrl}/api/generate`, {
        method: 'POST',
        body: JSON.stringify({ model, prompt, images: [base64Image], stream: false }),
    });
    // ... parseo y normalización de datos
}
```

### 2. Arquitectura Multiplataforma Híbrida
Configuración optimizada de **Supabase** para manejar sesiones de forma persistente tanto en Native (AsyncStorage) como en Web (localStorage).

```typescript
// Fragmento de src/lib/supabase.ts
const storage = Platform.OS === 'web' ? webStorage : AsyncStorage;

export const supabase = createClient<Database>(URL, KEY, {
    auth: {
        storage: storage as any,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
    },
});
```

### 3. UI System: Glassmorphism Core
El sistema de diseño utiliza una combinación de `BlurView` y gradientes lineales para lograr el efecto de "cristal".

```tsx
// Fragmento de src/components/ui/GlassCard.tsx
export function GlassCard({ children, intensity = 60, tint = 'dark' }) {
    return (
        <View style={styles.container}>
            <BlurView intensity={intensity} tint={tint} style={StyleSheet.absoluteFill} />
            <LinearGradient
                colors={['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.04)']}
                style={StyleSheet.absoluteFill}
            />
            <View style={styles.content}>{children}</View>
        </View>
    );
}
```

### 4. Internacionalización Dinámica (i18n)
Detección automática de idioma del dispositivo con fallback inteligente.

```typescript
// Fragmento de src/i18n/index.ts
const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'es';
const defaultLanguage = supportedLanguages.includes(deviceLanguage) ? deviceLanguage : 'es';

i18n.use(initReactI18next).init({
    resources,
    lng: defaultLanguage,
    fallbackLng: 'es',
});
```

---

## 🛠️ Stack de Desarrollo

| Tecnología | Propósito |
| :--- | :--- |
| **Expo (React Native)** | Motor principal multiplataforma |
| **Supabase** | Backend-as-a-Service (Auth & DB) |
| **Ollama** | Procesamiento de IA local (Vision/LLM) |
| **NativeWind** | Estilado basado en utilidades Tailwind |
| **Redux Toolkit** | Gestión de estado complejo |
| **TanStack Query** | Cacheo y sincronización de datos |

---

## 📂 Organización del Código

```text
FinanzasPers/
├── app/                  # Sistema de rutas basado en archivos (Expo Router)
├── src/
│   ├── components/ui/    # Componentes de diseño (GlassButton, Input, Card)
│   ├── lib/              # Servicios core (Supabase, Ollama, AI logic)
│   ├── i18n/             # Localización (EN/ES)
│   └── store/            # Lógica de Redux y Slices
├── assets/               # Fuentes premium e iconos
└── eas.json              # Configuración de compilación nativa
```

---

## ⚙️ Configuración Inicial

1. **Instalación**: `npm install`
2. **Entorno**: Configura el archivo `.env` (guíate por `.env.example`).
3. **IA**: Descarga Ollama y corre `ollama run qwen2-vl:7b`.
4. **Ejecución**: `npm run dev` o `npx expo start`.

---

## � Despliegue y Compilación (Expo & EAS)

El proyecto utiliza **Expo Application Services (EAS)** para facilitar la generación de binarios nativos sin necesidad de configurar Android Studio o Xcode localmente.

### 1. Requisitos Previos
- Tener una cuenta en [Expo.dev](https://expo.dev/).
- Instalar EAS CLI globalmente: `npm install -g eas-cli`.
- Iniciar sesión: `eas login`.

### 2. Configuración de EAS (`eas.json`)
El archivo `eas.json` define los perfiles de compilación. Hemos configurado el perfil `preview` para generar archivos APK instalables directamente.

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### 3. Generar APK de Android
Para generar una versión de prueba (APK) que puedas instalar en cualquier dispositivo Android, ejecuta:

```bash
eas build --platform android --profile preview
```

**Nota:** Durante el proceso, EAS te preguntará si deseas generar las credenciales de Android (Keystore). Di que **sí** para que Expo las gestione automáticamente.

### 4. Monitoreo y Descarga
Una vez lanzado el comando, puedes seguir el progreso en la terminal o en el dashboard de Expo. Al finalizar, obtendrás un enlace de descarga o un código QR para instalar la app.

---

## �📦 Releases

Las versiones compiladas listas para instalar en Android se encuentran en:
👉 **[GitHub Releases](https://github.com/RubenGarcia11/FinanzasPersonales/releases)**

---

## 📄 Concesión de Licencia

Este software se distribuye bajo la **Licencia MIT**. Siéntete libre de usarlo, modificarlo y distribuirlo conservando la atribución original.
