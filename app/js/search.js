function p(e,i){const t=document.createElement(e);return i&&Object.assign(t,i),t}function T(e,i,t){var s,a,n;t===void 0&&(t={});var o=(s=t.isImmediate)!=null&&s,r=(a=t.callback)!=null&&a,l=t.maxWait,m=Date.now(),h=[];function y(){if(l!==void 0){var c=Date.now()-m;if(c+i>=l)return l-c}return i}var v=function(){var c=[].slice.call(arguments),d=this;return new Promise(function(f,C){var k=o&&n===void 0;if(n!==void 0&&clearTimeout(n),n=setTimeout(function(){if(n=void 0,m=Date.now(),!o){var g=e.apply(d,c);r&&r(g),h.forEach(function(P){return(0,P.resolve)(g)}),h=[]}},y()),k){var _=e.apply(d,c);return r&&r(_),f(_)}h.push({resolve:f,reject:C})})};return v.cancel=function(c){n!==void 0&&clearTimeout(n),h.forEach(function(d){return(0,d.reject)(c)}),h=[]},v}function u(e,i){return new Proxy(e,{set(t,s,a,n){const o=s,r=t[o],l=Reflect.set(t,s,a,n);return r!==a&&i(o,a,r),l}})}class L{constructor(i){this.state=u({value:"default"},()=>{this.element.classList.remove(...this.classNamesArray),this.element.classList.add(this.state.value)}),this.classNames={default:"default",animated:"animated"},this.isTransitionStart=!1,this.classNamesArray=Object.values(this.classNames),this.onTransitionEnd=(t,s)=>{},this.onAnimate=(t,s)=>{},this.transitionEvent=()=>{this.isTransitionStart||(this.isTransitionStart=!0,this.onTransitionEnd(this,this.state),requestAnimationFrame(()=>this.isTransitionStart=!1))},this.setState=t=>{this.onAnimate(this,t),requestAnimationFrame(()=>{this.state.value=t})},this.element=i.element,i.hasOwnProperty("onTransitionEnd")&&(this.onTransitionEnd=i.onTransitionEnd),i.hasOwnProperty("onAnimate")&&(this.onAnimate=i.onAnimate),this.setEvent(),this.setState(this.state.value)}setEvent(){this.element.addEventListener("transitionend",this.transitionEvent,{passive:!0})}}class S{constructor(i){this.closeOnClick=!0,this.isPointerDownInside=!1,this.closeTimeout=null,this.isSleep=!1,this.updateFrame=null,this.onAnimatedCallback=()=>{},this.onTransitionEndCallback=()=>{},this.state=u({value:"closed"},(t,s,a)=>{this.element.classList.remove("open","closed"),this.element.classList.add(s)}),this.onAnimated=(t,s)=>{t.element.classList.remove("hidden"),this.onAnimatedCallback(this,s)},this.onTransitionEnd=t=>{t.state.value==="default"&&t.element.classList.add("hidden"),this.onTransitionEndCallback(this)},this.hashChange=T(()=>{location.hash===`#${this.id}`?this.open():this.close()},25),this.setEvents=()=>{window.addEventListener("hashchange",()=>{this.hashChange()},{passive:!0}),window.addEventListener("popstate",()=>{this.hashChange()},{passive:!0})},this.onEscape=t=>{t.key==="Escape"&&(t.preventDefault(),this.close())},this.documentPointerDownEvent=t=>{if(this.isSleep)return;if(!t.isTrusted){this.isSleep=!0,setTimeout(()=>{this.isSleep=!1},40);return}const s=t.target;this.isPointerDownInside=this.isClickOnPopup(s),!s.closest(`[href="#${this.id}"]`)&&(this.isPointerDownInside||(this.closeTimeout=setTimeout(()=>{this.close()},10)))},this.documentPointerUpEvent=()=>{this.isPointerDownInside&&this.closeTimeout&&(window.clearTimeout(this.closeTimeout),this.closeTimeout=null),this.isPointerDownInside=!1},this.isClickOnPopup=t=>{if(t.isEqualNode(this.element))return!0;let s=t.parentNode;for(;s;){if(s.isEqualNode(this.element))return!0;s=s.parentNode}return!1},this.updateDimensions=()=>{const t=this.element.querySelector(".popup__head"),s=this.element.querySelector(".popup__footer"),a=t?t.offsetHeight:0,n=s?s.offsetHeight:0,o=this.element.offsetHeight;this.element.style.setProperty("--popup-head-height",`${a}px`),this.element.style.setProperty("--popup-footer-height",`${n}px`),this.element.style.setProperty("--popup-height",`${o}px`)},this.startDimensionUpdates=()=>{const t=()=>{this.updateDimensions(),this.updateFrame=requestAnimationFrame(t)};t()},this.stopDimensionUpdates=()=>{this.updateFrame&&(cancelAnimationFrame(this.updateFrame),this.updateFrame=null)},this.onClick=t=>{if(this.isSleep)return;if(!t.isTrusted){this.isSleep=!0,setTimeout(()=>{this.isSleep=!1},40);return}if(!this.closeOnClick)return;const s=t.target;if(s.id===this.id||this.inner.isEqualNode(s)){this.close();return}if(s.closest(`[href="#${this.id}"]`)){t.preventDefault(),t.stopImmediatePropagation(),this.state.value==="open"?this.close():this.open();return}if(s.closest(".popup__close"))this.animator.state.value==="animated"&&setTimeout(()=>{this.close()});else{if(s.closest(`.popup#${this.element.id}`))return;this.close()}},this.close=()=>{if(this.animator.state.value==="default")return;this.state.value="closed",`#${this.id}`===location.hash&&history.pushState(null,"",location.pathname+location.search),this.stopDimensionUpdates(),this.animator.setState("default"),document.removeEventListener("pointerdown",this.documentPointerDownEvent),document.removeEventListener("pointerup",this.documentPointerUpEvent),document.removeEventListener("keydown",this.onEscape),document.removeEventListener("click",this.onClick)},this.open=()=>{if(this.animator.state.value==="animated")return;this.state.value="open";const t=`#${this.id}`;location.hash!==t&&history.pushState(null,"",t),this.animator.setState("animated"),this.startDimensionUpdates(),document.addEventListener("pointerdown",this.documentPointerDownEvent),document.addEventListener("pointerup",this.documentPointerUpEvent),document.addEventListener("click",this.onClick),document.addEventListener("keydown",this.onEscape)},this.element=i.element,document.body.append(this.element),this.inner=this.element.childNodes[0],this.id=this.element.id,i.hasOwnProperty("closeOnClick")&&(this.closeOnClick=i.closeOnClick),i.hasOwnProperty("onAnimated")&&(this.onAnimatedCallback=i.onAnimated),i.hasOwnProperty("onTransitionEnd")&&(this.onTransitionEndCallback=i.onTransitionEnd),this.setAnimator(),this.setEvents(),this.hashChange(),this.onTransitionEnd(this.animator)}setAnimator(){this.animator=new L({element:this.element,onAnimate:this.onAnimated,onTransitionEnd:this.onTransitionEnd})}}function b(e){try{const i=JSON.parse(e.gallery);if(i.length!==0)return i[0].img}catch{}}function A(e){e=`${parseInt(e)}`;let t="";for(let n=e.length-1;n>=0;n--)t+=e[n];console.log(t);let s="";for(let n=0;n<t.length;n++)n%3===0&&n!==0?s+=" "+t[n]:s+=t[n];let a="";for(let n=s.length-1;n>=0;n--)a+=s[n];return a}function w(e){const i=b(e)||"";return p("div",{className:"search__card",innerHTML:`
    <a
        href="${e.url}"
    >
        <div
            class="search__card-imgwrapper"
            style=""
        >
            <div
                class="search__card-bgimg"
                data-original="${i}"
                style="
                    background-image: url(&quot;${i}&quot;);
                "
            ></div>
        </div>
    </a>
    <div class="search__card-wrap-txt-and-btns">
        <div class="search__card-wrap-txt-and-opts">
            <a
                href="${e.url}"
            >
                <div class="search__card-textwrapper">
                    <div
                        class="search__card-title"
                    >
                    ${e.title}
                    </div>
                    <div
                        class="search__card-price-wrapper"
                    >
                        <div
                            class="search__card-price"
                        >
                            <div
                                class="search__card-price-value"
                                translate="no"
                            >
                                ${A(e.price)}
                            </div>
                            <div
                                class="search__card-price-currency"
                                translate="no"
                            >
                                р.
                            </div>
                        </div>
                    </div>
                </div>
            </a>
        </div>
    </div>
    `})}async function E(e={}){const{query:i,storepartuid:t,abortController:s}=e,a="1904000201",n=Date.now(),o=new URL("https://store.tildaapi.com/api/getproductslist/");o.searchParams.set("storepartuid",t||"504672645012"),o.searchParams.set("recid",a),o.searchParams.set("c",String(n)),i&&o.searchParams.set("filters[query]",i);try{const r=await fetch(o.toString(),{signal:s?.signal});if(!r.ok)throw new Error(`Ошибка при получении товаров: ${r.status} ${r.statusText}`);return await r.json()}catch(r){throw console.error("Ошибка в getProducts:",r),r}}async function q(e){(await E({storepartuid:"698617054452"})).products.forEach(t=>{const s=w(t);e.popularProducts.append(s)})}function D(e){window.popularCategories.forEach(t=>{const s=p("div",{className:"search__category",textContent:t});s.addEventListener("click",()=>{e.input.value=t;const a=new Event("input");e.input.dispatchEvent(a)}),e.popularCategories.append(s)})}async function $(e){D(e),q(e),new S({element:e.popup})}function x(){const e=p("div",{className:"popup search",id:"search",innerHTML:`
    <div class="popup__inner">
        <div class="popup__wrapper">
            <div class="search__input-zone">
                <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
                        stroke="#141315"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                    <path
                        d="M21.35 21.35L17 17"
                        stroke="#141315"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
                <input type="text" name="search" class="search__input empty" placeholder="Поиск"/>
                <button class="search__clear">
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M17.7981 6.20215L6.20215 17.7981"
                            stroke="#141315"
                            stroke-width="1.3"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                        <path
                            d="M6.20215 6.20215L17.7981 17.7981"
                            stroke="#141315"
                            stroke-width="1.3"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </button>
            </div>
            <div class="search__content">
                <div class="search__start-page show">
                    <div
                        class="search__start-page-wrapper search__popular-categories"
                    >
                        <div class="search_title">Популярные запросы</div>
                        <div class="search__popular">
                        </div>
                    </div>
                    <div class="search__start-page-wrapper js-store-grid-cont">
                        <div class="search_title">Популярные товары</div>
                        <div
                            class="search__popular-products search__products t-store__card-list"
                        ></div>
                    </div>
                </div>
                <div class="search__products-page js-store-grid-cont">
                    <div class="search_title">Популярные запросы</div>
                    <div class="search__products t-store__card-list"></div>
                </div>
            </div>
        </div>
    </div>
    `});return{popup:e,popularCategories:e.querySelector(".search__popular-categories .search__popular"),popularProducts:e.querySelector(".search__popular-products"),products:e.querySelector(".search__products-page .search__products"),clear:e.querySelector(".search__clear"),input:e.querySelector(".search__input"),startPage:e.querySelector(".search__start-page"),productsPage:e.querySelector(".search__products-page")}}function O(e,i=1e3){let t=null;return()=>{clearTimeout(t),t=setTimeout(e,i)}}class N{constructor(i){this.state=u({value:"loading"},(t,s,a)=>{this.productsContainer.classList.remove(a),this.productsContainer.classList.add(s)}),this.isEmpty=u({value:!0},()=>{this.isEmpty.value?(this.input.classList.add("empty"),this.nodes.startPage.classList.add("show"),this.nodes.productsPage.classList.remove("show")):(this.input.classList.remove("empty"),this.nodes.startPage.classList.remove("show"),this.nodes.productsPage.classList.add("show"))}),this.onInput=()=>{this.isEmpty.value=this.input.value==="",this.fillCards()},this.fillCards=async()=>{if(this.abortController&&this.abortController.abort(),this.input.value==="")return;this.state.value="loading",this.abortController=new AbortController;const t=await E({query:this.input.value,abortController:this.abortController});if(t){if(this.state.value="default",this.productsContainer.innerHTML="",t.products.length===0){this.setEmpty();return}t.products.forEach(s=>{this.productsContainer.append(w(s))})}},this.clearInput=()=>{this.input.value="";const t=new Event("input");this.input.dispatchEvent(t)},this.nodes=i,this.input=this.nodes.input,this.clear=this.nodes.clear,this.productsContainer=i.products,this.isEmpty.value=this.input.value==="",this.addEvents()}addEvents(){this.input.addEventListener("input",O(this.onInput,100)),this.clear.addEventListener("click",this.clearInput)}setEmpty(){console.log("empty"),this.productsContainer.innerHTML=`
      <div class="search__empty-text">Ничего не найдено. Попробуйте изменить запрос и мы поищем ещё раз.</div>`}}function I(){const e=x();document.body.append(e.popup),$(e),new N(e)}I();
