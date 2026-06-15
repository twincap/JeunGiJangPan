class ElectricBlanketSimulator {
    constructor() {
        this.isOn = false;
        this.currentStep = 0;
        this.heatLevel = 0;
        this.animFrame = null;
        this.stepHeat = { 0: 0, 1: 0.3, 2: 0.6, 3: 1.0 };

        this.blanket = document.getElementById('blanket');
        this.heatOverlay = document.getElementById('heatOverlay');
        this.ambientGlow = document.getElementById('ambientGlow');
        this.catSvg = document.getElementById('catSvg');
        this.powerBtn = document.getElementById('powerBtn');
        this.remoteDisplay = document.getElementById('remoteDisplay');
        this.leds = [document.getElementById('led1'), document.getElementById('led2'), document.getElementById('led3')];
        this.stepBtns = [document.getElementById('stepBtn1'), document.getElementById('stepBtn2'), document.getElementById('stepBtn3')];
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = document.getElementById('themeIcon');

        this.init();
    }

    init() {
        this.powerBtn.addEventListener('click', () => this.togglePower());

        this.stepBtns.forEach((btn, i) => {
            btn.addEventListener('click', () => {
                const step = i + 1;
                if (!this.isOn) {
                    this.isOn = true;
                    this.powerBtn.classList.add('active');
                }
                this.setStep(step);
            });
        });

        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        const saved = localStorage.getItem('blanket-theme');
        if (saved) {
            document.documentElement.setAttribute('data-theme', saved);
            this.themeIcon.textContent = saved === 'dark' ? '🌙' : '☀️';
        }

        this.startAnimationLoop();
    }

    toggleTheme() {
        const html = document.documentElement;
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        this.themeIcon.textContent = next === 'dark' ? '🌙' : '☀️';
        localStorage.setItem('blanket-theme', next);
    }

    togglePower() {
        this.isOn = !this.isOn;
        if (this.isOn) {
            this.powerBtn.classList.add('active');
            this.setStep(1);
        } else {
            this.powerBtn.classList.remove('active');
            this.currentStep = 0;
            this.updateUI();
        }
    }

    setStep(step) {
        if (this.currentStep === step) return;
        this.currentStep = step;
        this.updateUI();
    }

    updateUI() {
        const step = this.currentStep;
        const stepNames = ['OFF', '1단계', '2단계', '3단계'];
        const stepLabels = ['대기 중', '약하게 가열 중 🌤️', '적정 가열 중 ☀️', '강하게 가열 중 🔥'];

        this.remoteDisplay.textContent = stepNames[step];
        this.remoteDisplay.classList.toggle('on', step > 0);
        this.catSvg.setAttribute('data-step', step);

        this.stepBtns.forEach((btn, i) => btn.classList.toggle('active', i + 1 === step));

        this.leds.forEach((led, i) => {
            led.classList.remove('on-green', 'on-orange', 'on-red');
            if (step > 0 && i < step) {
                if (step === 1) led.classList.add('on-green');
                else if (step === 2) led.classList.add('on-orange');
                else led.classList.add('on-red');
            }
        });

        this.statusText.textContent = stepLabels[step];
        this.statusDot.classList.remove('on', 'hot');
        if (step > 0) this.statusDot.classList.add(step >= 3 ? 'hot' : 'on');

        this.ambientGlow.classList.remove('step1', 'step2', 'step3');
        if (step > 0) this.ambientGlow.classList.add(`step${step}`);
    }

    startAnimationLoop() {
        const tick = () => {
            const target = this.stepHeat[this.currentStep] || 0;
            if (Math.abs(this.heatLevel - target) < 0.004) {
                this.heatLevel = target;
            } else {
                this.heatLevel += (target - this.heatLevel) * 0.025;
            }
            this.renderBlanketHeat(this.heatLevel);
            this.animFrame = requestAnimationFrame(tick);
        };
        tick();
    }

    renderBlanketHeat(level) {
        this.blanket.classList.remove('heating-1', 'heating-2', 'heating-3');

        if (level <= 0.01) {
            this.heatOverlay.style.opacity = '0';
            return;
        }

        const r = 255;
        const g = Math.round(130 - level * 100);
        const b = Math.round(50 - level * 40);
        const intensity = level * 0.38;

        this.heatOverlay.style.background = `
            radial-gradient(ellipse at center,
                rgba(${r},${g},${b},${intensity}) 0%,
                rgba(${r},${g + 25},${b + 15},${intensity * 0.55}) 50%,
                rgba(${r},${g + 50},${b + 30},${intensity * 0.12}) 100%
            )
        `;
        this.heatOverlay.style.opacity = '1';

        if (level < 0.35)      this.blanket.classList.add('heating-1');
        else if (level < 0.75) this.blanket.classList.add('heating-2');
        else                   this.blanket.classList.add('heating-3');
    }
}

document.addEventListener('DOMContentLoaded', () => new ElectricBlanketSimulator());
