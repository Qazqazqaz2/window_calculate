// включаем интструменты разработчика Vue
Vue.config.debug = true
Vue.config.devtools = true

// функция для глубокого клонирования объектов
objectClone = function objectClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

openingTypeNameToCode = function openingTypeNameToCode(openingTypeName) {
  switch (openingTypeName) {
    case "Глухая":
      return "0"
    case "Поворотная":
      return "1"
    case "Поворотно-откидная":
      return "2"
    default:
      return "0"
  }
}

buildPreviewSvg = function buildPreviewSvg({type, sashesCount, sashCodes, variant}) {
  const n = Math.max(1, parseInt(sashesCount || 1, 10))
  const codes = (sashCodes || "").padEnd(n, "0").slice(0, n).split("")

  const vbW = 420
  const vbH = 320
  const outer = {x: 14, y: 14, w: 392, h: 292, r: 18}
  const inner = {x: 30, y: 30, w: 360, h: 260, r: 14}

  const isCard = variant === "card"
  const frameStroke = isCard ? "rgba(40, 50, 60, 0.25)" : "rgba(40, 50, 60, 0.22)"

  const defs = `
    <defs>
      <linearGradient id="frameGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f8fafc"/>
        <stop offset="0.5" stop-color="#e6edf5"/>
        <stop offset="1" stop-color="#cfd9e6"/>
      </linearGradient>
      <linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#dff7ff"/>
        <stop offset="0.55" stop-color="#a6e9ff"/>
        <stop offset="1" stop-color="#78d5ff"/>
      </linearGradient>
      <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="rgba(255,255,255,0.75)"/>
        <stop offset="0.35" stop-color="rgba(255,255,255,0.10)"/>
        <stop offset="1" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="rgba(15, 23, 42, 0.25)"/>
      </filter>
    </defs>
  `

  const base = []
  base.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" role="img" aria-label="Превью конфигурации">`)
  base.push(defs)
  base.push(`<g filter="url(#softShadow)">`)
  base.push(`<rect x="${outer.x}" y="${outer.y}" width="${outer.w}" height="${outer.h}" rx="${outer.r}" fill="url(#frameGrad)" stroke="${frameStroke}" stroke-width="2"/>`)
  base.push(`<rect x="${inner.x}" y="${inner.y}" width="${inner.w}" height="${inner.h}" rx="${inner.r}" fill="rgba(255,255,255,0.65)"/>`)

  const addSash = ({x, y, w, h, code, i, total, hingeSide}) => {
    const sash = []
    const pad = 8
    const sashFrame = {x: x + 3, y: y + 3, w: w - 6, h: h - 6, r: 12}
    const glass = {x: sashFrame.x + pad, y: sashFrame.y + pad, w: sashFrame.w - pad * 2, h: sashFrame.h - pad * 2, r: 10}

    sash.push(`<rect x="${sashFrame.x}" y="${sashFrame.y}" width="${sashFrame.w}" height="${sashFrame.h}" rx="${sashFrame.r}" fill="#e9eef5" stroke="rgba(45, 55, 72, 0.18)"/>`)
    sash.push(`<rect x="${glass.x}" y="${glass.y}" width="${glass.w}" height="${glass.h}" rx="${glass.r}" fill="url(#glassGrad)" stroke="rgba(12, 74, 110, 0.14)"/>`)
    sash.push(`<path d="M ${glass.x} ${glass.y} L ${glass.x + glass.w} ${glass.y} L ${glass.x + glass.w} ${glass.y + glass.h}"
      fill="none" stroke="url(#glassShine)" stroke-width="18" stroke-linecap="round" opacity="0.85"/>`)

    if (code !== "0") {
      const handleSide = hingeSide === "left" ? "right" : "left"
      const hx = handleSide === "left" ? (glass.x + 10) : (glass.x + glass.w - 14)
      const hy = glass.y + glass.h / 2 - 10
      sash.push(`<rect x="${hx}" y="${hy}" width="6" height="20" rx="3" fill="rgba(71, 85, 105, 0.85)"/>`)
      sash.push(`<rect x="${hx - 3}" y="${hy + 6}" width="12" height="8" rx="4" fill="rgba(148, 163, 184, 0.95)"/>`)

      const hingeX = hingeSide === "left" ? sashFrame.x : (sashFrame.x + sashFrame.w)
      const openX = hingeSide === "left" ? (sashFrame.x + sashFrame.w) : sashFrame.x
      const top = sashFrame.y + 10
      const bottom = sashFrame.y + sashFrame.h - 10
      const mid = sashFrame.y + sashFrame.h / 2

      if (code === "1" || code === "2") {
        sash.push(`<path d="M ${hingeX} ${top} L ${openX} ${mid} L ${hingeX} ${bottom}"
          fill="none" stroke="rgba(249, 115, 22, 0.55)" stroke-width="3" stroke-linecap="round"/>`)
      }
      if (code === "2") {
        sash.push(`<path d="M ${sashFrame.x + 16} ${sashFrame.y + 12} L ${sashFrame.x + sashFrame.w - 16} ${sashFrame.y + 30}"
          fill="none" stroke="rgba(56, 189, 248, 0.55)" stroke-width="3" stroke-linecap="round"/>`)
      }
    }

    return sash.join("")
  }

  if (type === "balcony") {
    const splitX = inner.x + Math.round(inner.w * 0.46)
    base.push(`<line x1="${splitX}" y1="${inner.y}" x2="${splitX}" y2="${inner.y + inner.h}" stroke="rgba(45, 55, 72, 0.18)" stroke-width="6" stroke-linecap="round"/>`)

    // door (left)
    const door = {x: inner.x + 4, y: inner.y + 4, w: (splitX - inner.x) - 8, h: inner.h - 8}
    base.push(`<rect x="${door.x}" y="${door.y}" width="${door.w}" height="${door.h}" rx="14" fill="#e9eef5" stroke="rgba(45, 55, 72, 0.18)"/>`)
    const doorGlass = {x: door.x + 12, y: door.y + 18, w: door.w - 24, h: door.h - 36}
    base.push(`<rect x="${doorGlass.x}" y="${doorGlass.y}" width="${doorGlass.w}" height="${doorGlass.h}" rx="12" fill="url(#glassGrad)" stroke="rgba(12, 74, 110, 0.14)"/>`)
    base.push(`<rect x="${door.x + door.w - 18}" y="${door.y + door.h / 2 - 14}" width="6" height="28" rx="3" fill="rgba(71, 85, 105, 0.9)"/>`)
    base.push(`<path d="M ${door.x + 6} ${door.y + 18} L ${door.x + door.w - 8} ${door.y + door.h / 2} L ${door.x + 6} ${door.y + door.h - 18}"
      fill="none" stroke="rgba(249, 115, 22, 0.45)" stroke-width="3" stroke-linecap="round"/>`)

    // window (right)
    const win = {x: splitX + 4, y: inner.y + 4, w: (inner.x + inner.w - splitX) - 8, h: inner.h - 8}
    const sashW = win.w / n
    for (let i = 0; i < n; i++) {
      const hingeSide = i < (n / 2) ? "left" : "right"
      base.push(addSash({
        x: win.x + i * sashW,
        y: win.y,
        w: sashW,
        h: win.h,
        code: codes[i],
        i,
        total: n,
        hingeSide
      }))
      if (i > 0) {
        const lx = win.x + i * sashW
        base.push(`<line x1="${lx}" y1="${win.y + 10}" x2="${lx}" y2="${win.y + win.h - 10}" stroke="rgba(45, 55, 72, 0.16)" stroke-width="4" stroke-linecap="round"/>`)
      }
    }
  } else {
    const sashW = inner.w / n
    for (let i = 0; i < n; i++) {
      const hingeSide = i < (n / 2) ? "left" : "right"
      base.push(addSash({
        x: inner.x + i * sashW,
        y: inner.y,
        w: sashW,
        h: inner.h,
        code: codes[i],
        i,
        total: n,
        hingeSide
      }))
      if (i > 0) {
        const lx = inner.x + i * sashW
        base.push(`<line x1="${lx}" y1="${inner.y + 10}" x2="${lx}" y2="${inner.y + inner.h - 10}" stroke="rgba(45, 55, 72, 0.16)" stroke-width="4" stroke-linecap="round"/>`)
      }
    }
  }

  base.push(`</g>`)
  base.push(`</svg>`)
  return base.join("")
}

// когда DOM загружен
document.addEventListener('DOMContentLoaded', () => {
  // удаление уведомлений по нажатию на кнопку .delete
  (document.querySelectorAll('.notification .delete') || []).forEach(($delete) => {
    $notification = $delete.parentNode;

    $delete.addEventListener('click', () => {
      $notification.parentNode.removeChild($notification);
    });
  });
  
  // маска для телефона (Россия)
  $(".ivan-calc input[name=phone]").inputmask("+7 (999) 999-99-99", {
    "placeholder": "_"
  });
});

// класс заказа
Order = class Order {
  // конструктор
  constructor(options) {
    // конфигурация
    this.configuration = null
    // изображение
    this.image = null
    // ключ для превью (0/1/2 по створкам)
    this.previewKey = null
    // тип дома
    this.houseType = null
    // профиль
    this.profile = null
    // стеклопакет
    this.glassPackage = null
    // цвет
    this.color = null

    // откосы
    this.slopes = false
    // подоконник
    this.sill = false
    // отливы
    this.apron = false
    // москитная сетка
    this.mosquitoNet = false
    // микропроветривание
    this.microVentilation = false
    // монтаж
    this.mounting = false

    // итого
    this.total = 0
  }

  // установка конфигурации
  setConfiguration(optConfiguration) {
    this.configuration = objectClone(optConfiguration)
    // обновляем изображение
    this.updateImage()
  }

  // обновление изображения в соответствии с параметрами
  updateImage() {
    // генерируем название изображения в зависимости от типа открытия створок
    let imageName = Object.values(this.configuration.sashes).reduce((imageName, sash) => {
      return imageName + openingTypeNameToCode(sash.openingType.name)
    }, "")

    this.previewKey = imageName
    this.image = this.configuration.images[imageName]
  }

  // название заказа
  getName() {
    let tmpName = this.configuration.name

    // добавляем к названию размеры
    switch (this.configuration.type) {
      case 'window':
        tmpName += " (" + this.configuration.windowWidth + "x" + this.configuration.windowHeight + ")"
        break
      case 'balcony':
        tmpName += " (" + this.configuration.doorWidth + "x" + this.configuration.doorHeight + ", " + this.configuration.windowWidth + "x" + this.configuration.windowHeight + ")"
        break
    }

    return tmpName
  }

  // итого
  getTotal() {
    let tmpTotal = 0

    if (this.configuration.type === "window") {
      // общая площадь изделия
      let area = this.configuration.windowWidth * this.configuration.windowHeight / (1000 * 1000)

      // рама
      let frame = (this.configuration.windowWidth + this.configuration.windowHeight) * 2 / 1000
      tmpTotal += frame * this.profile.windowFramePrice

      // импосты
      let nImpost = this.configuration.sashesCount - 1
      tmpTotal += ((this.configuration.windowHeight - 100) / 1000 * nImpost * this.profile.windowImpostPrice)

      // створки
      let sashWidth = this.configuration.windowWidth
      sashWidth -= 70 * 2 + 21 * 2 * nImpost
      sashWidth /= this.configuration.sashesCount
      let sashHeight = this.configuration.windowHeight - 70 * 2
      let sash = (sashWidth + sashHeight) * 2
      tmpTotal += sash / 1000 * this.configuration.sashesCount * this.profile.windowSashPrice

      // стеклопакет
      let glassPackageWidth = sashWidth - 10 * 2
      let glassPackageHeight = sashHeight - 10 * 2
      let glassPackageArea = glassPackageWidth * glassPackageHeight
      let glassPackagesArea = glassPackageArea * this.configuration.sashesCount
      tmpTotal += glassPackagesArea / (1000 * 1000) * this.glassPackage.price

      // фурнитура (типы открывания створок)
      Object.values(this.configuration.sashes).forEach(sash => {
        tmpTotal += sash.openingType.price
      })

      // цвет
      tmpTotal *= (100 + this.color.percent) / 100

      // откосы
      if (this.slopes === true) {
        let slopes = (this.configuration.windowWidth + this.configuration.windowHeight * 2) / 1000
        let slopesPrice = app.settings.slopes.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        tmpTotal += slopes * slopesPrice
      }

      // подоконник
      if (this.sill === true) {
        let sill = this.configuration.windowWidth / 1000
        let sillPrice = app.settings.sill.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        tmpTotal += sill * sillPrice
      }

      // отливы
      if (this.apron === true) {
        let apron = this.configuration.windowWidth / 1000
        let apronPrice = app.settings.apron.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        tmpTotal += apron * apronPrice
      }

      // москитная сетка
      if (this.mosquitoNet === true) {
        let apronArea = glassPackagesArea / (1000 * 1000)
        let apronPrice = app.settings.apron.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        Object.values(this.configuration.sashes).forEach(sash => {
          if (sash.openingType.name !== "Глухая") {
            tmpTotal += apronArea * apronPrice
          }
        })
      }

      // микропроветривание
      if (this.microVentilation === true) {
        Object.values(this.configuration.sashes).forEach(sash => {
          if (sash.openingType.name !== "Глухая") {
            tmpTotal += app.settings.microVentilationPrice
          }
        })
      }

      // монтаж
      if (this.mounting === true) {
        tmpTotal += area * app.settings.mountingPrice
      }
    } else if (this.configuration.type === "balcony") {
      // общая площадь изделия
      let area = (this.configuration.windowWidth * this.configuration.windowHeight + this.configuration.doorWidth * this.configuration.doorHeight) / (1000 * 1000)

      // рама
      let frame = ((this.configuration.windowWidth + this.configuration.windowHeight) * 2) / 1000
      tmpTotal += frame * this.profile.windowFramePrice

      // импосты
      let nImpost = this.configuration.sashesCount - 1
      tmpTotal += ((this.configuration.windowHeight - 100) / 1000 * nImpost * this.profile.windowImpostPrice)

      // створки
      let sashWidth = this.configuration.windowWidth
      sashWidth -= 70 * 2 + 21 * 2 * nImpost
      sashWidth /= this.configuration.sashesCount
      let sashHeight = this.configuration.windowHeight - 70 * 2
      let sash = (sashWidth + sashHeight) * 2
      tmpTotal += sash / 1000 * this.configuration.sashesCount * this.profile.windowSashPrice

      // стеклопакет
      let glassPackageWidth = sashWidth - 10 * 2
      let glassPackageHeight = sashHeight - 10 * 2
      let glassPackageArea = glassPackageWidth * glassPackageHeight
      let glassPackagesArea = glassPackageArea * this.configuration.sashesCount
      tmpTotal += glassPackagesArea / (1000 * 1000) * this.glassPackage.price

      // фурнитура (типы открывания створок)
      Object.values(this.configuration.sashes).forEach(sash => {
        tmpTotal += sash.openingType.price
      })

      // дверь
      // рама двери
      let doorFrame = ((this.configuration.doorWidth + this.configuration.doorHeight) * 2) / 1000
      let doorFramePrice = doorFrame * this.profile.windowFramePrice
      // створка двери
      let doorSashWidth = this.configuration.doorWidth - 70 * 2
      let doorSashHeight = this.configuration.doorHeight - 70 * 2
      let doorSash = (doorSashWidth + doorSashHeight) * 2
      let doorSashPrice = doorSash / 1000 * this.profile.windowSashPrice
      // стеклопакет двери
      let doorGlassPackageWidth = doorSashWidth - 10 * 2
      let doorGlassPackageHeight = doorSashHeight - 10 * 2
      let doorGlassPackageArea = doorGlassPackageWidth * doorGlassPackageHeight
      let doorGlassPackagePrice = doorGlassPackageArea / (1000 * 1000) * this.glassPackage.price
      // поворотно-откидная фурнитура двери
      let openingTypeSwingOutPrice = app.settings.openingTypes.reduce((price, x) => {
        if (x.name === "Поворотно-откидная") {
          return x.price
        } else {
          return price
        }
      }, 0)
      tmpTotal += doorFramePrice + doorSashPrice + doorGlassPackagePrice + openingTypeSwingOutPrice

      // цвет
      tmpTotal *= (100 + this.color.percent) / 100

      // откосы
      if (this.slopes === true) {
        let slopes = (this.configuration.windowWidth + this.configuration.doorWidth + this.configuration.windowHeight + this.configuration.doorHeight) / 1000
        let slopesPrice = app.settings.slopes.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        tmpTotal += slopes * slopesPrice
      }

      // подоконник
      if (this.sill === true) {
        let sill = this.configuration.windowWidth / 1000
        let sillPrice = app.settings.sill.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        tmpTotal += sill * sillPrice
      }

      // отливы
      if (this.apron === true) {
        let apron = this.configuration.windowWidth / 1000
        let apronPrice = app.settings.apron.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        tmpTotal += apron * apronPrice
      }

      // москитная сетка
      if (this.mosquitoNet === true) {
        let apronArea = glassPackagesArea / (1000 * 1000)
        let apronPrice = app.settings.apron.reduce((price, x) => {
          if (x.forId === this.houseType.id) {
            return x.price
          } else {
            return price
          }
        }, 0)
        Object.values(this.configuration.sashes).forEach(sash => {
          if (sash.openingType.name !== "Глухая") {
            tmpTotal += apronArea * apronPrice
          }
        })
      }

      // микропроветривание
      if (this.microVentilation === true) {
        Object.values(this.configuration.sashes).forEach(sash => {
          if (sash.openingType.name !== "Глухая") {
            tmpTotal += app.settings.microVentilationPrice
          }
        })
      }

      // монтаж
      if (this.mounting === true) {
        tmpTotal += area * app.settings.mountingPrice
      }
    }

    // применяем скидку
    tmpTotal = tmpTotal * (100 - app.settings.discount) / 100

    // округляем до копеек в большую сторону
    tmpTotal = Math.ceil(tmpTotal * 100) / 100

    this.total = tmpTotal

    return tmpTotal
  }
}

app = new Vue({
  el: "#calc",
  data: {
    ready: false,
    settings: null,
    orders: [],
    currentOrder: null
  },
  // хук создания экземпляра Vue
  created: function () {
    //console.log("created")
    this.loadSettings()
  },
  methods: {
    // загрузка БД
    loadSettings() {
      //console.log("loadSettings")
      this.$http.get('./assets/settings.json', {
        'responseType': 'json'
      }).then(response => {
        this.settings = response.body

        this.settings.configurations = this.settings.configurations.map(el => {
          // добавляем объекты по количеству створок для хранения выбранного способа открывания
          el.sashes = {}
          for (i = 0; i < el.sashesCount; i++) {
            el.sashes[i] = {"openingType": this.settings.openingTypes[0]}
          }

          // добавляем размеры
          if (el.type === "window") {
            el.windowWidth = 1000
            el.windowHeight = 1000
          } else if (el.type === "balcony") {
            el.windowWidth = 1000
            el.windowHeight = 1000
            el.doorWidth = 1000
            el.doorHeight = 1000
          }

          return el
        }, this)

        // создаем первый заказ
        this.addOrder()
      }, response => {
        //console.log('Ошибка в loadSettings()')
      }).then(response => {
        // указываем, что объект готов к работе
        this.ready = true
      });
    },
    getConfigurationPreviewSvg(configuration) {
      if (!configuration) return ""
      return buildPreviewSvg({
        type: configuration.type,
        sashesCount: configuration.sashesCount,
        sashCodes: "0".repeat(configuration.sashesCount || 1),
        variant: "card"
      })
    },
    getOrderPreviewSvg(order) {
      if (!order || !order.configuration || !order.configuration.sashes) return ""
      const codes = Object.values(order.configuration.sashes)
        .map(x => openingTypeNameToCode(x && x.openingType ? x.openingType.name : null))
        .join("")
      return buildPreviewSvg({
        type: order.configuration.type,
        sashesCount: order.configuration.sashesCount,
        sashCodes: codes,
        variant: "main"
      })
    },
    // добавление заказа
    addOrder: function () {
      // если заказов нет
      if (this.currentOrder === null) {
        // создаем новый заказ
        this.currentOrder = this.orders[this.orders.push(new Order()) - 1]

        // конфигурация
        this.currentOrder.setConfiguration(this.settings.configurations[0])
        // тип дома
        this.currentOrder.houseType = objectClone(this.settings.houseTypes[0])
        // профиль
        this.currentOrder.profile = objectClone(this.settings.profiles[0])
        // стеклопакет
        this.currentOrder.glassPackage = objectClone(this.settings.glassPackages[0])
        // цвет
        this.currentOrder.color = objectClone(this.settings.colors[0])
      } else {
        // создаем временный заказ
        let tmpOrder = this.orders[this.orders.push(new Order()) - 1]

        // конфигурация
        tmpOrder.setConfiguration(this.settings.configurations[0])

        // копируем параметры из текущего заказа
        // тип дома
        tmpOrder.houseType = objectClone(this.currentOrder.houseType)
        // профиль
        tmpOrder.profile = objectClone(this.currentOrder.profile)
        // стеклопакет
        tmpOrder.glassPackage = objectClone(this.currentOrder.glassPackage)
        // цвет
        tmpOrder.color = objectClone(this.currentOrder.color)

        // москитная сетка
        tmpOrder.mosquitoNet = this.currentOrder.mosquitoNet
        // откосы
        tmpOrder.slopes = this.currentOrder.slopes
        // подоконник
        tmpOrder.sill = this.currentOrder.sill
        // отливы
        tmpOrder.apron = this.currentOrder.apron
        // микропроветривание
        tmpOrder.microVentilation = this.currentOrder.microVentilation
        // монтаж
        tmpOrder.mounting = this.currentOrder.mounting

        // устанавливаем добавленный заказ текущим
        this.currentOrder = tmpOrder
      }
    },
    // удаление заказа
    deleteOrder: function (optIOrder) {
      // сохраняем индекс текущего заказа в массиве
      iCurrentOrder = (this.orders.indexOf(this.currentOrder) != -1) ? this.orders.indexOf(this.currentOrder) : 0
      // удаляем заказ
      this.orders.splice(optIOrder, 1)
      // устанавливаем текущий заказ в соотвествии с измененным массивом
      this.currentOrder = this.orders[iCurrentOrder === 0 ? iCurrentOrder : iCurrentOrder - 1]
    },
    // отправка данных на почту
    send: function () {
      $(".c__total .notification").closest(".column.is-full").remove()

      if ($(".ivan-calc input[name=name]").val() == "") {
        $(".ivan-calc input[name=name]").addClass("is-danger");
        $(".ivan-calc input[name=name]").focus();
        return false;
      } else {
        $(".ivan-calc input[name=name]").removeClass("is-danger");
        $(".ivan-calc input[name=name]").addClass("is-success");
      }
      if (!$(".ivan-calc input[name=phone]").inputmask("isComplete")) {
        $(".ivan-calc input[name=phone]").addClass("is-danger");
        $(".ivan-calc input[name=phone]").focus();
        return false;
      } else {
        $(".ivan-calc input[name=phone]").removeClass("is-danger");
        $(".ivan-calc input[name=phone]").addClass("is-success");
      }

      var sendData = {
        'orders': this.orders,
        'clientName': $("input[name=name]").val(),
        'clientPhone': $("input[name=phone]").val(),
        'total': this.total
      }

      that = this

      $.ajax({
        method: "POST",
        url: "./assets/php/send.php",
        data: sendData
      }).done(function (msg) {
        console.log(msg);
        if (msg == true) {
          $(".c__total").append('<div class="column is-full"><div class="notification is-success is-light"><button class="delete"></button>Ваша заявка успешно отправлена. Спасибо!</div></div>');
        } else {
          $(".c__total").append('<div class="column is-full"><div class="notification is-danger is-light"><button class="delete"></button>Произошла ошибка. Позвоните нам: <a href="tel:' + that.settings.companyPhone.replace(/[^0-9]/gim, "") + '">' + that.settings.companyPhone + '</a></div></div>');
        }
      }).fail(function () {
        $(".c__total").append('<div class="column is-full"><div class="notification is-danger is-light"><button class="delete"></button>Не удалось отправить заявку (сервер недоступен). Позвоните нам: <a href="tel:' + that.settings.companyPhone.replace(/[^0-9]/gim, "") + '">' + that.settings.companyPhone + '</a></div></div>');
      });
    }
  },
  filters: {
    // форматированный вывод цены
    priceFormat: function (value) {
      if (!value) return ''
      return value.toFixed(2).replace('.', ',').replace(/(\d)(?=(\d\d\d)+([^\d]|$))/g, '$1 ')
    }
  },
  computed: {
    // итоговая стоимость всех заказов
    total: function () {
      let tmpTotal = this.orders.reduce((sum, order) => {
        return sum + order.getTotal()
      }, 0)
      tmpTotal = Math.round(tmpTotal * 100) / 100
      return tmpTotal
    }
  }
})