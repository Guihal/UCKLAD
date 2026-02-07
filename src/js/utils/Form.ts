import { reactive } from './reactive';
import { wpFetch } from './wpFetch';

export class Form {
    form: HTMLFormElement;
    errorNode: HTMLElement;
    successNode: HTMLElement;
    button: HTMLElement;

    errorText = reactive(
        {
            value: '',
        },
        () => {
            if (!this.errorNode) return;
            this.errorNode.textContent = this.errorText.value;
        },
    );
    state: {
        value: 'default' | 'sending' | 'send' | 'error';
    } = reactive(
        {
            value: 'default',
        },
        () => {
            this.button.classList.remove('disabled');
            this.successNode.classList.add('hidden');
            this.errorNode.classList.add('hidden');

            if (this.state.value === 'sending') {
                if (!this.button) return;
                this.button.classList.add('disabled');
            }
            if (this.state.value === 'send') {
                if (!this.successNode) return;
                this.successNode.classList.remove('hidden');
            }
            if (this.state.value === 'error') {
                if (!this.errorNode) return;
                this.errorNode.classList.remove('hidden');
            }
        },
    );

    constructor(form: HTMLFormElement) {
        this.form = form;
        this.errorNode = this.form.querySelector('.form_error');
        this.button = this.form.querySelector('.form_send');
        this.successNode = this.form.querySelector('.form_success');

        this.addEvent();
    }

    send = async (ev: SubmitEvent) => {
        ev.preventDefault();

        if (this.state.value === 'sending') return;
        this.state.value = 'sending';
        const payload = {};
        const fields = this.form.getElementsByClassName('form_input') as HTMLCollectionOf<HTMLTextAreaElement | HTMLInputElement>;

        for (let i = 0; i < fields.length; i++) {
            const name = fields[i].name;
            const value = fields[i].value.trim();

            payload[name] = value;
        }

        const request = await wpFetch(this.form.dataset.action, payload, {
            cache: false,
        });

        if (!request.success) {
            this.state.value = 'error';
            this.errorText.value = request.error;
        } else {
            this.state.value = 'send';
            this.form.reset();
        }
    };

    addEvent() {
        this.form.addEventListener('submit', this.send);
    }
}
