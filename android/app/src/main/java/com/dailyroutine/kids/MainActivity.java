package com.dailyroutine.kids;

import android.Manifest;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.util.Log;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "DailyRoutineTTS";
    private static final int CAMERA_PERMISSION_REQUEST_CODE = 1001;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private boolean ttsInitializing = false;
    private String pendingSpeechText = null;

    public class AndroidTTSBridge {
        @JavascriptInterface
        public void speak(String text) {
            if (text == null || text.trim().isEmpty()) {
                return;
            }
            final String cleanText = text.trim();
            runOnUiThread(() -> speakInternal(cleanText));
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                pendingSpeechText = null;
                if (tts != null && ttsReady) {
                    tts.stop();
                }
            });
        }

        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }
    }

    private void speakInternal(String text) {
        if (tts != null && ttsReady) {
            String utteranceId = "daily_routine_" + System.currentTimeMillis();
            int result = tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
            if (result == TextToSpeech.SUCCESS) {
                Log.d(TAG, "AndroidTTS speaking: " + text);
                return;
            }
            Log.w(TAG, "AndroidTTS speak failed (result=" + result + "), rebinding TTS service...");
        } else {
            Log.i(TAG, "AndroidTTS not bound yet (ready=" + ttsReady + "), queueing text and initializing...");
        }

        pendingSpeechText = text;
        reinitTextToSpeech();
    }

    private void shutdownTextToSpeech() {
        ttsReady = false;
        ttsInitializing = false;
        if (tts != null) {
            try {
                tts.stop();
                tts.shutdown();
            } catch (Exception e) {
                Log.w(TAG, "Error shutting down TextToSpeech", e);
            }
            tts = null;
        }
    }

    private void reinitTextToSpeech() {
        shutdownTextToSpeech();
        initTextToSpeech();
    }

    private void initTextToSpeech() {
        if (tts != null && ttsReady) {
            return;
        }
        if (ttsInitializing) {
            return;
        }
        ttsInitializing = true;
        Log.i(TAG, "Binding to native TextToSpeech engine...");
        tts = new TextToSpeech(getApplicationContext(), status -> runOnUiThread(() -> {
            ttsInitializing = false;
            if (status == TextToSpeech.SUCCESS && tts != null) {
                AudioAttributes audioAttributes = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build();
                tts.setAudioAttributes(audioAttributes);

                int result = tts.setLanguage(Locale.US);
                if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts.setLanguage(Locale.getDefault());
                }
                tts.setPitch(1.1f);
                tts.setSpeechRate(0.95f);
                ttsReady = true;
                Log.i(TAG, "Native TextToSpeech successfully initialized and bound");

                if (pendingSpeechText != null && !pendingSpeechText.isEmpty()) {
                    String toSpeak = pendingSpeechText;
                    pendingSpeechText = null;
                    String utteranceId = "daily_routine_" + System.currentTimeMillis();
                    int speakRes = tts.speak(toSpeak, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
                    Log.d(TAG, "AndroidTTS spoke queued text after rebind (res=" + speakRes + "): " + toSpeak);
                }
            } else {
                ttsReady = false;
                Log.e(TAG, "TextToSpeech initialization failed with status: " + status);
            }
        }));
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        enableImmersiveFullscreen();
        initTextToSpeech();

        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new AndroidTTSBridge(), "AndroidTTS");
        }

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                this,
                new String[] { Manifest.permission.CAMERA },
                CAMERA_PERMISSION_REQUEST_CODE
            );
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        if (tts == null || !ttsReady) {
            initTextToSpeech();
        }
    }

    @Override
    public void onStop() {
        shutdownTextToSpeech();
        super.onStop();
    }

    @Override
    public void onDestroy() {
        shutdownTextToSpeech();
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enableImmersiveFullscreen();
        }
    }

    private void enableImmersiveFullscreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.hide(WindowInsetsCompat.Type.systemBars());
            controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            );
        }
    }
}
