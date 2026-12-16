import { LitElement, css, html } from 'lit';

/**
 * Componente Web reutilizable (<loader-logo-smf>) en JavaScript puro con Lit.
 *
 * Personalizable mediante atributos HTML o variables CSS en el host:
 *  - size / --tamano-logo (ej. "340px", "min(72vw, 340px)")
 *  - duration / --duracion-ciclo (segundos, ej. 2.6)
 *  - stagger / --desfase-escalon (segundos, ej. 0.11)
 *  - scale / --escala-escalon (ej. 1.045)
 *  - brightness / --brillo-escalon (ej. 1.14)
 *  - sun-glow-max / --sol-glow-max (px, ej. 24)
 *  - sun-glow-opacity / --sol-glow-opacidad (0..1, ej. 0.72)
 *  - cloud-shift / --desplazamiento-nube (px en viewBox, ej. 14)
 *  - rotate-angle / --angulo-rotacion (grados, ej. 8)
 *  - rotate-duration / --duracion-rotacion (segundos, ej. 6)
 *  - paused (booleano)
 *  - label (texto aria-label)
 */
export class LoaderLogoSmf extends LitElement {
  static properties = {
    size: { type: String },
    duration: { type: Number },
    stagger: { type: Number },
    scale: { type: Number },
    brightness: { type: Number },
    sunGlowMax: { type: Number, attribute: 'sun-glow-max' },
    sunGlowOpacity: { type: Number, attribute: 'sun-glow-opacity' },
    cloudShift: { type: Number, attribute: 'cloud-shift' },
    rotateAngle: { type: Number, attribute: 'rotate-angle' },
    rotateDuration: { type: Number, attribute: 'rotate-duration' },
    paused: { type: Boolean, reflect: true },
    label: { type: String },
  };

  constructor() {
    super();
    this.size = '180px';
    this.duration = 2.6;
    this.stagger = 0.11;
    this.scale = 1.300;
    this.brightness = 1.14;
    this.sunGlowMax = 24;
    this.sunGlowOpacity = 0.72;
    this.cloudShift = 14;
    this.rotateAngle = 15;
    this.rotateDuration = 6;
    this.paused = false;
    this.label = 'Cargando...';
  }

  static styles = css`
    :host {
      display: inline-grid;
      place-items: center;
      line-height: 0;
    }

    .logo-loader {
      display: grid;
      place-items: center;
      gap: 1.35rem;
    }

    .logo-loader svg {
      width: var(--tamano-logo, var(--_size, 340px));
      height: auto;
      display: block;
      overflow: visible;
    }

    .loader-label {
      font-family: var(--bs-font-sans-serif, 'Public Sans', system-ui, -apple-system, sans-serif);
      font-size: 0.9375rem;
      font-weight: 600;
      line-height: 1.4;
      letter-spacing: 0.015em;
      color: #384551;
      text-align: center;
      user-select: none;
    }

    /* 0. Rotación pendular solo en los escalones alrededor del centro del cielo */
    .escalones-rotacion {
      transform-box: view-box;
      transform-origin: 656.29816px 756.2652px;
      will-change: transform;
      --_angulo: var(--angulo-rotacion, var(--_prop-rotate-angle, 8deg));
      animation: vaiven-rotacion-escalones
        var(--duracion-rotacion, var(--_prop-rotate-duration, 6s))
        linear
        infinite;
    }

    @keyframes vaiven-rotacion-escalones {
      0% {
        transform: rotate(0deg);
        animation-timing-function: ease-out;
      }
      25% {
        transform: rotate(var(--_angulo));
        animation-timing-function: ease-in;
      }
      50% {
        transform: rotate(0deg);
        animation-timing-function: ease-out;
      }
      75% {
        transform: rotate(calc(var(--_angulo) * -1));
        animation-timing-function: ease-in;
      }
      100% {
        transform: rotate(0deg);
      }
    }

    /* 1. Escalones en secuencia anclados al círculo del cielo (cx=656.29816, cy=756.2652) */
    .escalon {
      opacity: 1;
      transform-box: view-box;
      transform-origin: 656.29816px 756.2652px;
      will-change: transform, filter;
      --_escala: var(--escala-escalon, var(--_prop-scale, 1.045));
      --comp-anclaje: calc(-236px * (var(--_escala) - 1));
      animation: pulso-escalon
        var(--duracion-ciclo, var(--_prop-duration, 2.6s))
        cubic-bezier(0.32, 0.08, 0.24, 1)
        infinite;
    }

    @keyframes pulso-escalon {
      0% {
        transform: translate(0px, 0px) scale(1);
        filter: brightness(1);
      }
      18% {
        transform:
          translate(
            calc(var(--ux, 0) * var(--comp-anclaje)),
            calc(var(--uy, 0) * var(--comp-anclaje))
          )
          scale(var(--_escala));
        filter: brightness(var(--brillo-escalon, var(--_prop-brightness, 1.14)));
      }
      44%,
      100% {
        transform: translate(0px, 0px) scale(1);
        filter: brightness(1);
      }
    }

    /* Secuencia exacta: rayo-1 (inferior) -> rayo-12 (conectado al sol) */
    #path11    { --ux:  0.914; --uy:  0.407; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 0);  }
    #path19    { --ux:  0.755; --uy:  0.656; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 1);  }
    #path20    { --ux:  0.515; --uy:  0.857; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 2);  }
    #path18    { --ux:  0.208; --uy:  0.978; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 3);  }
    #path10    { --ux: -0.259; --uy:  0.966; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 4);  }
    #path21    { --ux: -0.656; --uy:  0.755; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 5);  }
    #path9     { --ux: -0.899; --uy:  0.438; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 6);  }
    #path8     { --ux: -0.996; --uy: -0.087; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 7);  }
    #path7     { --ux: -0.788; --uy: -0.616; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 8);  }
    #path13    { --ux: -0.391; --uy: -0.921; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 9);  }
    #path6     { --ux:  0.225; --uy: -0.974; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 10); }
    #path2-3-7 { --ux:  0.695; --uy: -0.719; animation-delay: calc(var(--desfase-escalon, var(--_prop-stagger, 0.11s)) * 11); }

    /* 2. Resplandor suave del sol */
    #path33 {
      will-change: filter;
      animation: resplandor-solar var(--duracion-sol, 3.6s) ease-in-out infinite;
    }

    @keyframes resplandor-solar {
      0%,
      100% {
        filter: drop-shadow(0 0 var(--sol-glow-min, 8px) rgba(251, 232, 92, 0.32));
      }
      50% {
        filter: drop-shadow(
          0 0 var(--sol-glow-max, var(--_prop-glow-max, 24px))
            rgba(251, 232, 92, var(--sol-glow-opacidad, var(--_prop-glow-opacity, 0.72)))
        );
      }
    }

    /* 3. Vaivén suave de nubes dentro del círculo del cielo */
    .nube {
      will-change: transform;
      --_desplazamiento: var(--desplazamiento-nube, var(--_prop-cloud-shift, 14px));
    }

    #path16 {
      animation: vaiven-nube-derecha var(--duracion-nubes, 7s) ease-in-out infinite;
    }

    #path17 {
      animation: vaiven-nube-izquierda calc(var(--duracion-nubes, 7s) * 1.15) ease-in-out infinite;
    }

    #path15 {
      animation: vaiven-nube-derecha calc(var(--duracion-nubes, 7s) * 0.9) ease-in-out infinite;
      animation-delay: -1.8s;
    }

    @keyframes vaiven-nube-derecha {
      0%,
      100% {
        transform: translateX(calc(var(--_desplazamiento) * -0.5));
      }
      50% {
        transform: translateX(var(--_desplazamiento));
      }
    }

    @keyframes vaiven-nube-izquierda {
      0%,
      100% {
        transform: translateX(calc(var(--_desplazamiento) * 0.6));
      }
      50% {
        transform: translateX(calc(var(--_desplazamiento) * -0.9));
      }
    }

    :host([paused]) .escalones-rotacion,
    :host([paused]) .escalon,
    :host([paused]) #path33,
    :host([paused]) .nube {
      animation-play-state: paused;
    }

    @media (prefers-reduced-motion: reduce) {
      .escalones-rotacion,
      .escalon,
      #path33,
      .nube {
        animation: none;
        transform: none;
        filter: none;
      }
    }
  `;

  render() {
    const inlineProps = `
      --_size: ${this.size};
      --_prop-duration: ${this.duration}s;
      --_prop-stagger: ${this.stagger}s;
      --_prop-scale: ${this.scale};
      --_prop-brightness: ${this.brightness};
      --_prop-glow-max: ${this.sunGlowMax}px;
      --_prop-glow-opacity: ${this.sunGlowOpacity};
      --_prop-cloud-shift: ${this.cloudShift}px;
      --_prop-rotate-angle: ${this.rotateAngle}deg;
      --_prop-rotate-duration: ${this.rotateDuration}s;
    `;

    return html`
      <div class="logo-loader" role="status" aria-label=${this.label} style=${inlineProps}>
        <svg
          viewBox="0 0 1335 1340"
          version="1.1"
          id="svg12"
          width="1335"
          height="1340"
          xml:space="preserve"
          xmlns:xlink="http://www.w3.org/1999/xlink"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs id="defs12">
            <linearGradient id="linearGradient29">
              <stop style="stop-color:#fbe85c;stop-opacity:1;" offset="0.50863725" id="stop30" />
              <stop style="stop-color:#d6cb78;stop-opacity:0.09549072;" offset="0.99000001" id="stop31" />
            </linearGradient>
            <linearGradient id="linearGradient28">
              <stop style="stop-color:#259fd3;stop-opacity:1;" offset="0" id="stop28" />
              <stop style="stop-color:#73c9f2;stop-opacity:1;" offset="1" id="stop29" />
            </linearGradient>
            <linearGradient
              xlink:href="#linearGradient28"
              id="linearGradient32"
              x1="490.57693"
              y1="905.48145"
              x2="822.01978"
              y2="607.04895"
              gradientUnits="userSpaceOnUse"
            />
            <linearGradient
              xlink:href="#linearGradient29"
              id="linearGradient33"
              gradientUnits="userSpaceOnUse"
              x1="728.58221"
              y1="713.13177"
              x2="1177.2366"
              y2="197.01398"
              gradientTransform="translate(-0.7499229,0.1567057)"
            />
            <clipPath id="clip-cielo">
              <circle cx="656.29816" cy="756.2652" r="223" />
            </clipPath>
          </defs>

          <g class="escalones-rotacion">
          <path
            class="escalon"
            d="m 869.582,824.325 c -3.379,11.078 -10.465,27.945 -16.181,38.517 -2.489,4.602 -4.384,8.456 -4.213,8.564 1.469,0.927 15.547,9.685 20.312,12.636 3.3,2.043 18.375,11.261 33.5,20.484 15.125,9.223 32,19.563 37.5,22.978 5.5,3.416 12.925,7.992 16.5,10.17 3.575,2.178 11.9,7.253 18.5,11.277 6.6,4.024 13.422,8.168 15.16,9.209 l 3.16,1.892 5.074,-8.867 c 12.26,-21.423 26.466,-56.545 33.042,-81.685 1.151,-4.4 2.329,-8.75 2.619,-9.667 0.596,-1.886 -0.051,-2.105 -26.055,-8.832 -23.985,-6.204 -56.873,-14.778 -71.5,-18.639 -5.225,-1.38 -15.575,-4.093 -23,-6.03 -7.425,-1.938 -18.45,-4.845 -24.5,-6.462 -6.05,-1.617 -12.419,-3.201 -14.154,-3.52 l -3.155,-0.581 -2.609,8.556"
            id="path11"
            style="fill:#83192d;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 843.121,880.113 c -6.054,9.738 -14.67,20.424 -25.499,31.623 -7.865,8.134 -10.612,11.599 -9.916,12.507 2.067,2.701 66.225,82.237 74.928,92.888 3.43,4.197 15.988,19.722 27.908,34.5 11.92,14.778 22.187,26.99 22.815,27.138 1.666,0.392 17.535,-12.634 29.519,-24.229 13.239,-12.81 27.932,-30.669 38.289,-46.54 6.167,-9.451 14.963,-25.984 14.35,-26.975 -0.322,-0.521 -4.732,-3.521 -9.8,-6.666 -5.068,-3.145 -12.59,-7.813 -16.715,-10.373 -4.125,-2.559 -13.8,-8.622 -21.5,-13.471 C 930.7,927.337 846.933,875 846.635,875 c -0.185,0 -1.766,2.301 -3.514,5.113"
            id="path19"
            style="fill:#92222c;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 796.518,931.522 c -14.42,11.819 -40.278,27.084 -57.156,33.74 l -4.139,1.633 4.926,13.802 c 2.71,7.592 5.553,15.603 6.318,17.803 0.765,2.2 3.715,10.525 6.556,18.5 2.841,7.975 5.53,15.625 5.977,17 0.447,1.375 3.143,9.025 5.993,17 2.849,7.975 8.031,22.6 11.514,32.5 5.764,16.385 11.397,32.299 19.646,55.5 1.662,4.675 3.398,9.625 3.858,11 0.461,1.375 2.698,7.675 4.972,14 2.274,6.325 5.331,14.987 6.794,19.25 1.462,4.263 3.227,7.75 3.921,7.75 5.104,0 46.409,-19.489 65.627,-30.966 20.499,-12.241 42.764,-28.345 59.49,-43.029 8.395,-7.37 9.185,-8.357 8,-10.005 -0.723,-1.006 -9.435,-11.88 -19.359,-24.164 -9.925,-12.285 -35.82,-44.386 -57.546,-71.336 -21.725,-26.95 -44.205,-54.769 -49.955,-61.819 -5.75,-7.051 -12.327,-15.249 -14.615,-18.219 l -4.161,-5.401 -6.661,5.461"
            id="path20"
            style="fill:#bf2c26;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 552.378,969.25 c -2.553,5.087 -7.444,14.65 -10.868,21.25 -3.424,6.6 -12.196,23.7 -19.494,38 -7.298,14.3 -16.079,31.4 -19.513,38 -3.435,6.6 -11.986,23.25 -19.003,37 -7.017,13.75 -15.345,29.95 -18.506,36 -3.161,6.05 -11.712,22.7 -19.002,37 -7.29,14.3 -16.158,31.541 -19.706,38.314 -3.548,6.773 -6.244,12.852 -5.993,13.508 0.395,1.028 7.179,4.331 27.707,13.49 39.35,17.556 92.997,32.182 141.769,38.651 6.689,0.888 33.498,3.532 35.828,3.535 1.975,0 2.135,-0.684 2.734,-11.748 0.349,-6.463 1.086,-19.175 1.638,-28.25 0.968,-15.948 1.951,-32.54 4.011,-67.75 0.539,-9.213 1.448,-24.4 2.02,-33.75 0.572,-9.35 1.487,-24.65 2.034,-34 1.61,-27.503 2.991,-50.933 3.979,-67.5 3.927,-65.862 4.386,-59.958 -4.664,-59.985 -16.031,-0.047 -50.432,-8.562 -72.204,-17.87 -4.045,-1.73 -7.528,-3.145 -7.74,-3.145 -0.212,0 -2.474,4.163 -5.027,9.25"
            id="path10"
            style="fill:#eb4324;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 725.5,970.608 c -4.688,1.719 -19.634,5.634 -27.5,7.204 -13.454,2.684 -18.416,3.27 -32.75,3.867 L 650,982.313 v 3.904 c 0,3.229 -3.596,67.776 -8.986,161.283 -0.571,9.9 -1.485,25.875 -2.031,35.5 -0.547,9.625 -1.442,25.375 -1.99,35 -0.548,9.625 -1.126,20.482 -1.284,24.126 l -0.288,6.626 6.964,0.647 c 18.723,1.74 64.058,-1.771 97.115,-7.521 26.126,-4.544 79.5,-19.188 79.5,-21.811 0,-0.735 -4.119,-12.657 -13.153,-38.067 -1.662,-4.675 -3.39,-9.625 -3.84,-11 -0.45,-1.375 -3.144,-9.025 -5.987,-17 -2.842,-7.975 -7.118,-20.125 -9.501,-27 -2.384,-6.875 -6.668,-19.025 -9.521,-27 -2.852,-7.975 -5.549,-15.625 -5.993,-17 -0.443,-1.375 -2.681,-7.675 -4.973,-14 -2.292,-6.325 -4.999,-13.975 -6.016,-17 -1.017,-3.025 -4.17,-12.025 -7.006,-20 -2.836,-7.975 -8.299,-23.5 -12.139,-34.5 -9.098,-26.062 -10.026,-28.513 -10.757,-28.43 -0.338,0.039 -2.414,0.731 -4.614,1.538"
            id="path18"
            style="fill:#d33028;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 424,805.114 c -2.475,0.483 -15.75,2.694 -29.5,4.913 -13.75,2.22 -33.1,5.352 -43,6.962 -9.9,1.609 -26.55,4.302 -37,5.984 -10.45,1.682 -21.475,3.494 -24.5,4.027 -3.025,0.533 -13.825,2.313 -24,3.955 -58.09,9.377 -71.577,11.556 -102.5,16.563 -18.7,3.028 -39.85,6.441 -47,7.584 -7.15,1.144 -17.5,2.837 -23,3.763 l -10,1.685 0.084,4.196 c 0.112,5.582 1.881,15.242 6.534,35.678 13.515,59.368 37.912,115.85 72.132,166.999 5.527,8.26 12.308,17.957 15.069,21.548 12.957,16.848 18.093,23.029 19.135,23.029 0.623,0 11.913,-8.154 25.089,-18.119 13.176,-9.966 32.507,-24.586 42.957,-32.49 10.45,-7.904 35.65,-26.98 56,-42.391 20.35,-15.411 45.55,-34.487 56,-42.39 10.45,-7.904 28.9,-21.891 41,-31.083 12.1,-9.192 30.714,-23.292 41.364,-31.334 10.65,-8.042 19.852,-15.896 19.852,-15.896 -3.58599,-5.88751 -36.15423,-47.42292 -43.06243,-94.85245"
            id="path9"
            style="fill:#ed7731;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 461.5,918.336 c -11,8.371 -33.95,25.755 -51,38.631 -17.05,12.876 -51.025,38.553 -75.5,57.06 -24.475,18.507 -56.875,43.005 -72,54.439 -15.125,11.434 -30.964,23.319 -35.198,26.412 -4.233,3.092 -7.721,5.952 -7.75,6.356 -0.119,1.668 19.69,23.517 37.445,41.3 34.263,34.32 63.662,58.326 104.003,84.926 11,7.253 21.8,14.237 24,15.519 14.095,8.215 15.409,8.834 16.304,7.687 0.501,-0.641 6.882,-12.866 14.181,-27.166 7.299,-14.3 14.955,-29.15 17.014,-33 2.059,-3.85 8.133,-15.55 13.499,-26 5.366,-10.45 13.467,-26.2 18.004,-35 4.536,-8.8 12.189,-23.65 17.007,-33 4.818,-9.35 11.336,-21.95 14.485,-28 3.149,-6.05 10.121,-19.55 15.493,-30 5.372,-10.45 12.126,-23.5 15.008,-29 22.313,-42.581 26.73,-51.744 25.381,-52.653 -0.757,-0.51 -3.587,-2.079 -6.29,-3.487 -15.814,-8.238 -36.314,-24.1 -51.323,-39.712 -5.63,-5.856 -10.805,-10.622 -11.5,-10.59 -0.694,0.032 -10.263,6.907 -21.263,15.278"
            id="path21"
            style="fill:#ec622c;fill-opacity:1"
          />
          <path
            class="escalon"
            d="M 76.183,564.196 C 64.292,594.32 53.079,639.213 48.13,676.5 c -2.617,19.723 -3.125,25.361 -4.253,47.165 -2.098,40.605 1.011,79.77 10.218,128.693 l 1.29,6.858 5.058,-0.48 c 2.781,-0.264 18.107,-2.579 34.057,-5.143 15.95,-2.565 34.625,-5.562 41.5,-6.661 6.875,-1.1 19.475,-3.123 28,-4.497 32.718,-5.275 57.995,-9.324 77.75,-12.457 7.012,-1.112 15.225,-2.444 18.25,-2.961 3.025,-0.516 8.65,-1.424 12.5,-2.017 3.85,-0.593 9.475,-1.503 12.5,-2.023 3.025,-0.519 9.775,-1.612 15,-2.428 9.393,-1.466 23.452,-3.701 47.25,-7.51 6.738,-1.078 25.3,-4.038 41.25,-6.576 44.401,-7.067 45.155,-7.784 45.155,-7.784 -1.46403,-7.00598 -5.22803,-17.11968 -2.859,-51.769 1.321,-19.333 2.459,-27.11 6.404,-43.764 1.609,-6.794 2.721,-12.559 2.47,-12.809 -0.391,-0.391 -115.963,-42.609 -128.67,-47.003 -2.475,-0.856 -10.35,-3.714 -17.5,-6.352 -7.15,-2.638 -24.475,-8.935 -38.5,-13.993 -14.025,-5.058 -29.55,-10.69 -34.5,-12.516 -4.95,-1.826 -38.475,-13.993 -74.5,-27.039 -36.025,-13.046 -66,-23.904 -66.612,-24.131 -0.612,-0.226 -2.054,1.976 -3.205,4.893"
            stroke="none"
            fill="#f08a24"
            fill-rule="evenodd"
            id="path8"
            style="fill:#f39136;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 231,274.439 c -12.442,11.377 -40.993,39.917 -50.581,50.561 -38.39,42.618 -74.232,96.066 -100.923,150.5 -13.512,27.556 -29.186,65.956 -27.377,67.073 0.52,0.322 2.169,0.961 3.664,1.421 1.494,0.459 10.142,3.612 19.217,7.006 9.075,3.394 17.625,6.542 19,6.996 1.375,0.454 6.1,2.163 10.5,3.799 4.4,1.635 22.4,8.254 40,14.709 17.6,6.455 35.6,13.058 40,14.673 4.4,1.615 10.25,3.761 13,4.768 15.008,5.497 27.9,10.234 35,12.86 4.4,1.628 19.925,7.325 34.5,12.661 14.575,5.335 30.775,11.266 36,13.179 5.225,1.912 11.75,4.318 14.5,5.345 2.75,1.027 11.3,4.182 19,7.01 7.7,2.828 16.25,5.999 19,7.047 27.492,10.472 82.522,30.244 84.435,30.336 2.108,0.101 2.732,-0.708 4.649,-6.027 10.427,-28.935 30.331,-59.672 52.96,-81.786 l 9.139,-8.931 -23.539,-29.569 C 461.27,530.591 437.623,500.958 307.528,338 c -27.004,-33.825 -51.689,-64.762 -54.855,-68.75 -3.167,-3.988 -6.302,-7.229 -6.966,-7.203 -0.664,0.026 -7.282,5.602 -14.707,12.392"
            stroke="none"
            fill="#ffb834"
            fill-rule="evenodd"
            id="path7"
            style="fill:#f3b13d;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 620.5,56.601 c -11.55,0.724 -24.825,1.672 -29.5,2.107 l -8.5,0.792 0.264,5.5 c 0.247,5.159 0.965,13.183 3.217,36 0.516,5.225 1.425,14.675 2.019,21 0.594,6.325 1.503,15.775 2.019,21 0.516,5.225 1.385,14.225 1.931,20 0.546,5.775 1.46,15.225 2.031,21 0.571,5.775 3.304,34.35 6.072,63.5 2.768,29.15 5.465,57.5 5.993,63 0.527,5.5 1.407,14.725 1.954,20.5 0.547,5.775 1.446,15.113 1.997,20.75 0.552,5.637 1.454,14.863 2.006,20.5 0.551,5.637 1.45,14.975 1.997,20.75 0.547,5.775 1.446,15.113 1.997,20.75 0.552,5.637 1.454,14.863 2.005,20.5 0.551,5.637 1.464,14.975 2.029,20.75 0.566,5.775 1.465,15.113 1.999,20.75 0.533,5.637 1.408,14.863 1.943,20.5 0.535,5.637 1.444,15.425 2.019,21.75 1.535,16.869 1.243,16.16 6.279,15.269 8.263,-1.462 41.621,-0.79 53.729,1.082 22.708,3.51 38.742,8.063 59.44,16.877 l 11.94,5.085 1.56,-2.315 c 0.858,-1.274 3.385,-5.731 5.616,-9.907 2.23,-4.175 5.887,-10.966 8.125,-15.091 10.575,-19.492 23.942,-44.224 27.564,-51 2.204,-4.125 5.242,-9.75 6.75,-12.5 1.508,-2.75 4.436,-8.15 6.506,-12 2.07,-3.85 4.992,-9.25 6.495,-12 1.502,-2.75 7.69,-14.225 13.751,-25.5 6.061,-11.275 12.368,-22.975 14.016,-26 2.979,-5.468 11.2,-20.692 36.988,-68.5 14.79,-27.419 18.229,-33.784 23.503,-43.5 2.901,-5.345 18.494,-34.244 40.738,-75.5 3.826,-7.097 26.786,-49.49 32.175,-59.408 2.309,-4.249 2.66,-5.599 1.636,-6.296 -2.695,-1.834 -33.315,-17.042 -43.108,-21.41 C 875.495,86.753 803.706,67.093 737.5,60.012 c -5.5,-0.588 -11.8,-1.281 -14,-1.541 -10.683,-1.26 -54.652,-3.414 -67.5,-3.307 -7.975,0.067 -23.95,0.714 -35.5,1.437"
            id="path6"
            style="fill:#f8d851;fill-opacity:1"
          />
          <path
            class="escalon"
            d="m 568.5,91.087 c -2.75,0.475 -8.15,1.336 -12,1.915 -53.548,8.045 -120.877,27.212 -165,46.972 -2.2,0.985 -7.375,3.247 -11.5,5.026 -21.341,9.205 -58.406,28.973 -84,44.799 -19.683,12.171 -59.31,40.254 -62.893,44.571 -1.361,1.641 -11.965,-11.818 175.192,222.38 55.93,69.987 102.065,127.25 102.521,127.25 0.457,0 3.497,-2.079 6.755,-4.62 25.594,-19.96 58.613,-35.429 89.425,-41.898 4.125,-0.866 8.543,-1.795 9.817,-2.064 2.154,-0.455 2.28,-0.859 1.78,-5.704 -0.945,-9.16 -2.484,-24.868 -3.597,-36.714 -0.594,-6.325 -1.503,-15.775 -2.019,-21 -2.213,-22.412 -3.209,-32.758 -7.033,-73 -2.221,-23.375 -4.469,-47 -4.996,-52.5 -0.526,-5.5 -1.405,-14.725 -1.952,-20.5 -0.547,-5.775 -1.446,-15.113 -1.997,-20.75 -0.552,-5.637 -1.454,-14.863 -2.005,-20.5 -0.551,-5.637 -1.464,-14.975 -2.029,-20.75 -0.566,-5.775 -1.451,-15 -1.969,-20.5 -0.901,-9.574 -1.765,-18.472 -4.029,-41.5 -0.567,-5.775 -1.455,-15 -1.971,-20.5 -0.516,-5.5 -1.416,-14.725 -2,-20.5 -0.584,-5.775 -1.487,-15 -2.009,-20.5 -1.6,-16.888 -2.892,-30.693 -3.509,-37.5 -0.947,-10.452 -1.498,-13.007 -2.777,-12.888 -0.663,0.061 -3.455,0.5 -6.205,0.975"
            id="path13"
            style="fill:#f6c742;fill-opacity:1"
          />
          </g>
          <circle
            style="fill:url(#linearGradient32);fill-opacity:1;stroke:none;stroke-width:2.62694;stroke-opacity:1"
            id="path22"
            cx="656.29816"
            cy="756.2652"
            r="223"
          />
          <g class="escalones-rotacion">
          <path
            class="escalon"
            id="path2-3-7"
            style="fill:url(#linearGradient33);fill-opacity:1;stroke:none;stroke-opacity:1"
            d="m 1004.3628,114.60969 c -10e-4,3e-5 0,0.002 0,0.002 L 681.8,699.6 L 702.8,713.7 L 1294.0913,403.26991 c -0.2461,-3.462 -14.0957,-35.6949 -22.4297,-50.9629 -26.692,-48.898 -52.2457,-83.1422 -90.8477,-121.7442 -42.446,-42.446 -84.5458,-72.7145 -137.5488,-98.8945 -17.023,-8.40798 -36.7407,-17.05662 -38.8867,-17.05662 -0.01,0 -0.01,-0.002 -0.012,-0.002 z"
          />
          </g>
          <circle
            style="fill:#fbe85c;fill-opacity:1;stroke:none;stroke-width:2.78631;stroke-opacity:1"
            id="path33"
            cx="706.28473"
            cy="700.06134"
            r="95"
          />
          <g clip-path="url(#clip-cielo)">
            <path
              class="nube"
              d="m 756.032,734.065 c -9.441,2.472 -16.942,6.957 -23.068,13.794 l -4.802,5.358 -6.331,-2.075 c -13.739,-4.504 -25.379,-5.138 -39.787,-2.165 -20.387,4.207 -34.81,15.743 -36.673,29.334 -0.726,5.296 1.326,4.514 -18.871,7.195 -21.441,2.846 -37.796,7.531 -41.386,11.857 -4.528,5.455 10.473,11.38 39.386,15.558 47.893,6.919 134.915,8.514 189,3.464 9.9,-0.925 25.425,-1.734 34.5,-1.798 18.837,-0.133 24.55,-1.274 26.043,-5.2 2.584,-6.796 5.142,-25.968 5.672,-42.513 l 0.565,-17.626 -5.716,-2.138 c -7.697,-2.88 -18.661,-4.338 -26.564,-3.532 -8.31,0.847 -20.444,4.65 -25.197,7.897 -2.033,1.389 -4.087,2.525 -4.564,2.525 -0.477,0 -2.346,-1.974 -4.154,-4.386 -5.871,-7.836 -15.718,-13.771 -26.569,-16.015 -10.295,-2.129 -22.246,-1.952 -31.484,0.466"
              id="path16"
              style="fill:#ffffff;fill-opacity:1"
            />
            <path
              class="nube"
              d="m 440.126,810.659 c -2.177,0.47 -2.325,0.874 -1.778,4.862 2.238,16.33 19.737,52.82 35.776,74.601 2.682,3.643 4.9,7.018 4.929,7.5 0.029,0.483 7.342,8.063 16.25,16.845 l 16.197,15.967 21,-0.237 c 75.027,-0.846 137.56,-10.202 145.1,-21.71 1.489,-2.272 1.493,-2.696 0.051,-4.898 -3.826,-5.838 -28.656,-12.896 -56.783,-16.14 -5.631,-0.65 -5.632,-0.651 -6.145,-4.481 -1.942,-14.479 -18.865,-28.456 -41.223,-34.048 -7.143,-1.786 -11.683,-2.237 -22,-2.183 -12.448,0.065 -19.782,1.333 -33.089,5.723 -1.835,0.605 -2.356,-0.044 -4.284,-5.332 -5.679,-15.576 -22.107,-29.236 -41.627,-34.615 -5.94,-1.636 -27.63,-2.879 -32.374,-1.854"
              id="path17"
              style="fill:#ffffff;fill-opacity:1"
            />
            <path
              class="nube"
              d="m 466.869,634.263 c -9.837,15.371 -16.301,28.118 -22.544,44.455 -2.854,7.469 -9.968,34.227 -10.493,39.468 l -0.332,3.314 9,0.644 c 14.552,1.042 69.424,0.936 90,-0.172 28.869,-1.556 59.825,-4.934 74,-8.076 l 5,-1.108 0.059,-13.923 0.058,-13.923 -2.429,-0.61 c -1.336,-0.335 -8.765,-1.586 -16.508,-2.78 l -14.079,-2.17 -1.134,-4.441 c -2.703,-10.587 -7.677,-17.16 -18.166,-24.007 -17.395,-11.356 -43.905,-14.967 -65.301,-8.895 -13.078,3.711 -12.516,3.761 -13.917,-1.241 -1.277,-4.561 -6.532,-13.808 -7.835,-13.785 -0.411,0.007 -2.832,3.27 -5.379,7.25"
              id="path15"
              style="fill:#ffffff;fill-opacity:1"
            />
          </g>
        </svg>
        ${this.label ? html`<span class="loader-label">${this.label}</span>` : ''}
      </div>
    `;
  }
}

if (!customElements.get('loader-logo-smf')) {
  customElements.define('loader-logo-smf', LoaderLogoSmf);
}
