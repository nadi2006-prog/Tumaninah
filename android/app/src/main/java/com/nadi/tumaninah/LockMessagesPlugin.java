package com.nadi.tumaninah;

import android.Manifest;
import android.os.Build;
import android.content.Context;

import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.concurrent.TimeUnit;

@CapacitorPlugin(
    name = "LockMessages",
    permissions = {
        @Permission(
            alias = "notifications",
            strings = {Manifest.permission.POST_NOTIFICATIONS}
        )
    }
)
public class LockMessagesPlugin extends Plugin {

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 ||
            getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject result = new JSObject();
            result.put("granted", true);
            call.resolve(result);
            return;
        }

        requestPermissionForAlias("notifications", call, "permissionCallback");
    }

    @PermissionCallback
    private void permissionCallback(PluginCall call) {
        JSObject result = new JSObject();
        result.put(
            "granted",
            getPermissionState("notifications") == PermissionState.GRANTED
        );
        call.resolve(result);
    }


    @PluginMethod
    public void getStatus(PluginCall call) {
        android.content.SharedPreferences prefs =
            getContext().getSharedPreferences(
                "tumaninah_messages", Context.MODE_PRIVATE
            );

        JSObject result = new JSObject();
        result.put("enabled", prefs.getBoolean("enabled", false));
        result.put("mode", prefs.getString("mode", "all"));
        result.put("intervalMinutes", prefs.getInt("interval", 30));
        call.resolve(result);
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        Integer requestedInterval = call.getInt("intervalMinutes");
        int interval = requestedInterval == null ? 30 : requestedInterval;
        interval = Math.max(15, Math.min(interval, 1440));

        String mode = call.getString("mode");
        if (mode == null) mode = "all";

        if (!mode.equals("all") &&
            !mode.equals("quran") &&
            !mode.equals("azkar")) {
            mode = "all";
        }

        Context context = getContext();

        context.getSharedPreferences("tumaninah_messages", Context.MODE_PRIVATE)
            .edit()
            .putBoolean("enabled", true)
            .putString("mode", mode)
            .putInt("interval", interval)
            .apply();

        WorkManager workManager = WorkManager.getInstance(context);

        workManager.cancelUniqueWork("tumaninah_first_message");

        OneTimeWorkRequest first = new OneTimeWorkRequest.Builder(
            LockMessageWorker.class
        ).build();

        workManager.enqueueUniqueWork(
            "tumaninah_first_message",
            ExistingWorkPolicy.REPLACE,
            first
        );

        PeriodicWorkRequest periodic = new PeriodicWorkRequest.Builder(
            LockMessageWorker.class,
            interval,
            TimeUnit.MINUTES
        ).build();

        workManager.enqueueUniquePeriodicWork(
            "tumaninah_periodic_messages",
            ExistingPeriodicWorkPolicy.REPLACE,
            periodic
        );

        JSObject result = new JSObject();
        result.put("enabled", true);
        result.put("intervalMinutes", interval);
        result.put("mode", mode);
        call.resolve(result);
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        getContext().getSharedPreferences("tumaninah_messages", Context.MODE_PRIVATE)
            .edit()
            .putBoolean("enabled", false)
            .apply();

        WorkManager.getInstance(getContext())
            .cancelUniqueWork("tumaninah_periodic_messages");

        WorkManager.getInstance(getContext())
            .cancelUniqueWork("tumaninah_first_message");

        call.resolve();
    }
}
