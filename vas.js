const supabaseUrl = 'https://fkoefsaiykyevoilzuxb.supabase.co';
const supabaseKey = 'sb_publishable_FSMw2NisRPBhrNWA6Z5s8g_O3rNfYa3';

const supabaseClient = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

const form = document.querySelector('form');
const vasslider = document.querySelector('.vas-slider');
const msg = document.getElementById('msg');
const saveButton = document.getElementById('save-button');

const focusCard = document.getElementById('focus-card');
const focusBoxes = document.querySelectorAll('input[name="focus"]');
const focusOtherText = document.getElementById('focus-other-text');

/* ---------- スライダー ---------- */
vasslider.addEventListener('input', input);

function input(event) {
    const percent = event.target.value;
    msg.innerText = percent;
    msg.style.left = percent + '%';
}

/* ---------- 着目点（複数選択） ---------- */
focusBoxes.forEach(function (box) {
    box.addEventListener('change', updateFocus);
});

function updateFocus(event) {
    // 選ばれている項目の見た目を変える
    focusBoxes.forEach(function (box) {
        box.closest('.focus-item').classList.toggle('checked', box.checked);
    });

    // 「その他」を選んだら記述欄を出す
    const otherBox = document.querySelector('input[name="focus"][value="その他"]');
    if (otherBox.checked) {
        focusOtherText.style.display = 'block';
        if (event && event.target === otherBox) focusOtherText.focus();
    } else {
        focusOtherText.style.display = 'none';
    }

    // 1つでも選んだらエラー表示を消す
    if (getFocusPoints().length > 0) focusCard.classList.remove('has-error');
}

function getFocusPoints() {
    return Array.from(focusBoxes)
        .filter(function (box) { return box.checked; })
        .map(function (box) { return box.value; });
}

/* ---------- 保存 ---------- */
saveButton.addEventListener('click', save);

async function save(event) {
    event.preventDefault();
    const patientId = document.querySelector('[name="patient_id"]').value.trim();
    const evaluatorId = document.querySelector('[name="evaluator_id"]').value.trim();
    const vas = vasslider.value;
    const focusPoints = getFocusPoints();
    const focusOther = focusPoints.includes('その他') ? focusOtherText.value.trim() : '';

    if (patientId === '' || evaluatorId === '') {
        alert('利用者IDと評価者IDを入力してください。');
        return;
    }

    if (focusPoints.length === 0) {
        focusCard.classList.add('has-error');
        focusCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = '保存中...';

    const { error } = await supabaseClient
        .from('evaluations')
        .insert({
            patient_id: patientId,
            evaluator_id: evaluatorId,
            vas: Number(vas),
            focus_points: focusPoints,          // 例：["肩", "体幹・姿勢"]
            focus_other: focusOther || null,    // 「その他」の記述（なければ空）
        });

    if (error) {
        console.error(error);
        alert('保存できませんでした。電波の状態を確認して、もう一度「評価を保存」を押してください。');
        saveButton.disabled = false;
        saveButton.textContent = '評価を保存';
        return;
    }

    form.style.display = 'none';
    document.getElementById('complete-screen').style.display = 'flex';

    setTimeout(function () {
        form.style.display = 'block';
        document.getElementById('complete-screen').style.display = 'none';

        saveButton.disabled = false;
        saveButton.textContent = '評価を保存';

        form.reset();
        msg.textContent = '50';
        msg.style.left = '50%';
        focusCard.classList.remove('has-error');
        updateFocus();
    }, 2000);
}
