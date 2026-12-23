# تشغيل الـ AI على سيرفر اللينكس

الموديل بشتغل على السيرفر نفسه عن طريق Ollama: مجاني، وبدون مفتاح API.
بده تقريبًا 4GB رام فاضية للموديل و4GB مساحة. إذا السيرفر عليه ماينكرافت، راقبوا الرام.

## 1. تشغيل

```bash
git clone https://github.com/7osni-dev/startcup.git
cd startcup/server
docker compose --profile tunnel up -d
```

أول مرة بنزّل الموديل، استنّوا لحد ما يخلص:

```bash
docker compose logs -f model
```

## 2. الرابط

```bash
docker compose logs tunnel | grep trycloudflare.com
```

الرابط اللي بطلع بفتح الموقع كامل ومعه الـ AI. عشان يشتغل كمان على رابط جيت هاب، حطّوه بملف `config.js`.
هاد الرابط بتغيّر كل ما التونل يعيد تشغيل. لرابط ثابت: دومين مع Nginx Proxy Manager على بورت 8090 (وشغّلوا بدون `--profile tunnel`).

## إشياء مفيدة

- موديل ثاني: `MODEL=اسم-الموديل docker compose up -d`
- وقف: `docker compose --profile tunnel down`
- فحص: `curl localhost:8090/api/health` لازم يطلع `{"ok":true}`
- الحماية: 8 أسئلة بالدقيقة لكل شخص، والمحادثات ما بتنحفظ على السيرفر.
