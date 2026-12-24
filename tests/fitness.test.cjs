// Run from the repository root with node --test tests/fitness.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', 'public', file), 'utf8');

for (const plan of ['equipment', 'no_equipment']) {
    test(plan + ' renders the default and all nine selections', () => {
        const html = read('workout/' + plan + '.html');
        const fields = { workoutPlan: {} };
        for (const id of ['fitnessLevel', 'workoutType']) {
            const select = html.split('<select id="' + id + '"')[1].split('</select>')[0];
            assert.match(select, /onchange="updateWorkoutPlan\(\)"/);
            fields[id] = { value: select.match(/option value="([^"]+)"/)[1] };
        }
        const page = { document: { getElementById: id => fields[id] } };
        const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
        vm.runInNewContext(script, page);
        assert.match(fields.workoutPlan.innerHTML, /Full Body Workout \(Beginner\)/);
        const types = { fullBody: 'Full Body Workout', muscleBuilding: 'Muscle Building', fatLoss: 'Fat Loss' };
        for (const level of ['Beginner', 'Intermediate', 'Advanced']) {
            for (const [type, title] of Object.entries(types)) {
                fields.fitnessLevel.value = level.toLowerCase();
                fields.workoutType.value = type;
                page.updateWorkoutPlan();
                const output = fields.workoutPlan.innerHTML;
                assert.ok(output.includes(title + ' (' + level + ')'));
                assert.equal(output.match(/<iframe title="[^"]+"/g)?.length, 2);
            }
        }
    });
}

test('adult BMI categories cover both sides of each boundary', () => {
    let submit;
    const fields = {
        healthCalculatorForm: { addEventListener(event, fn) {
            assert.equal(event, 'submit');
            submit = fn;
        } },
        age: { value: '20' }, height: { value: '200' }, weight: {},
        gender: { value: 'male' }, results: {}
    };
    vm.runInNewContext(read('js/health_calculator.js'), {
        document: { getElementById: id => fields[id] }
    });
    for (const [bmi, expected] of [
        [18.49, 'Underweight'], [18.5, 'Healthy weight'],
        [24.9, 'Healthy weight'], [24.99, 'Healthy weight'],
        [25, 'Overweight'], [29.9, 'Overweight'], [29.99, 'Overweight'], [30, 'Obesity']
    ]) {
        fields.weight.value = String(bmi * 4);
        submit({ preventDefault() {} });
        assert.ok(fields.results.innerHTML.includes('(' + expected + ')'), String(bmi));
    }
    fields.age.value = '19';
    submit({ preventDefault() {} });
    assert.match(fields.results.textContent, /20 and older/);
});
