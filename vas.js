const supabaseUrl = 'https://fkoefsaiykyevoilzuxb.supabase.co';
const supabaseKey = 'sb_publishable_FSMw2NisRPBhrNWA6Z5s8g_O3rNfYa3';

const supabaseClient = supabase.createClient(
    supabaseUrl,
    supabaseKey
);

let vasslider = document.querySelector('.vas-slider');

vasslider.addEventListener("input", input);

let msg = document.getElementById('msg');

function input(event){

    msg.innerText = event.target.value;

    let percent = event.target.value;

    msg.style.left = percent + "%";
}

let saveButton = document.querySelector('button');
saveButton.addEventListener("click", save);
async function save(event){
    event.preventDefault();
    let patientId = document.querySelector('[name = "patient_id"]').value.trim();
    let evaluatorId = document.querySelector('[name = "evaluator_id"]').value.trim();
    let vas = vasslider.value;

    if(patientId === "" || evaluatorId === ""){
        alert("患者IDと評価者IDを入力してください。");
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "保存中...";

    console.log(patientId);
    console.log(evaluatorId);
    console.log(vas);

    const { data, error } = await supabaseClient
    .from('evaluations')
    .insert({
        patient_id: patientId,
        evaluator_id: evaluatorId,
        vas: Number(vas)
    });

    if (error) {
        console.error(error);
        saveButton.disabled = false;
        saveButton.textContent = "評価を保存";
        return;
    }

    console.log("保存成功");

    document.querySelector('form').style.display = 'none';
    document.getElementById('complete-screen').style.display = 'flex';

    setTimeout(function() {
        document.querySelector('form').style.display = 'block';
        document.getElementById('complete-screen').style.display = 'none';

        saveButton.disabled = false;
        saveButton.textContent = "評価を保存";

        document.querySelector('form').reset();
        msg.textContent = "50";
        msg.style.left = "50%";
    }, 2000);
}




