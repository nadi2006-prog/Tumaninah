package com.nadi.tumaninah;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.util.Random;

public class LockMessageWorker extends Worker {

    private static final String CHANNEL_ID = "tumaninah_messages";

    private static final String[] QURAN = {
        "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
        "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
        "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ",
        "لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ",
        "وَاذْكُر رَّبَّكَ إِذَا نَسِيتَ"
    };

    private static final String[] AZKAR = {
        "سبحان الله وبحمده، سبحان الله العظيم",
        "لا إله إلا الله وحده لا شريك له",
        "أستغفر الله وأتوب إليه",
        "اللهم صل وسلم على نبينا محمد",
        "لا حول ولا قوة إلا بالله"
    };

    private static final String[] DUAS = {
        "اللهم ارزق قلبي طمأنينة لا تزول",
        "اللهم اجعل يومي مليئاً بالخير والبركة",
        "يا رب، اشرح صدري ويسّر أمري",
        "اللهم اغفر لي وارحمني واهدني"
    };

    public LockMessageWorker(Context context, WorkerParameters params) {
        super(context, params);
    }

    @Override
    public Result doWork() {
        Context context = getApplicationContext();

        SharedPreferences prefs = context.getSharedPreferences(
            "tumaninah_messages", Context.MODE_PRIVATE
        );

        if (!prefs.getBoolean("enabled", false)) {
            return Result.success();
        }

        String mode = prefs.getString("mode", "all");
        String message;

        if ("quran".equals(mode)) {
            message = random(QURAN);
        } else if ("azkar".equals(mode)) {
            message = random(AZKAR);
        } else {
            String[][] groups = {QURAN, AZKAR, DUAS};
            message = random(groups[new Random().nextInt(groups.length)]);
        }

        createChannel(context);

        Notification notification = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(context.getApplicationInfo().icon)
            .setContentTitle("لحظة طمأنينة")
            .setContentText(message)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .build();

        try {
            NotificationManager manager =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);

            manager.notify(4107, notification);
        } catch (SecurityException e) {
            return Result.success();
        }

        return Result.success();
    }

    private String random(String[] items) {
        return items[new Random().nextInt(items.length)];
    }

    private void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "رسائل الطمأنينة",
                NotificationManager.IMPORTANCE_DEFAULT
            );

            channel.setDescription("آيات وأذكار وأدعية متجددة");

            NotificationManager manager =
                context.getSystemService(NotificationManager.class);

            manager.createNotificationChannel(channel);
        }
    }
}
